import ICSS from "../enums/ICSS.js"
import IStatementType from "../enums/IStatementType.js"
import Rule from "../rules/Rule.js"
import BlockRule from "../rules/BlockRule.js"
import VariableRule from "../rules/VariableRule.js"
import DescriptorsRule from "../rules/groups/DescriptorsRule.js"
import Selector from "../queries/Selector.js"
import CommentBlock from "./CommentBlock.js"
import { tokenize } from "./Tokenizer.js"
import { statementOf, emptyStatements } from "./Statements.js"
import { splitSafe, normalize } from "../utils/Text.js"


/** statement types with blocks and nested statements (`@media`, `@layer`, ...) */
const GROUPS = [IStatementType.GROUP, IStatementType.CONDITIONAL_GROUP]


/**
 * build the stylesheet objects from the tokenizer tree
 *
 *   tokenize(css) -> tree (rule/atrule/declaration/comment nodes with positions)
 *   build(css)    -> { comments, css, statements, blocks, variables }
 *
 * `nodes` keeps the object built for each node (used by the references)
 *
 * @param {string} cssText
 * @returns {{comments, css, statements, blocks, variables, warnings, tree, nodes, unknown}}
 */
export const build = (cssText) => {
    const text = cssText || ICSS.EMPTY
    const tree = tokenize(text)
    const nodes = new Map()     // node -> Rule | BlockRule | statement
    const unknown = new Set()   // at-rules not in `ICSSStatements` (read as blocks)

    const warnings = []         // invalid parts that were skipped (`{ line, message, query }`)

    /**
     * rule node with a valid selector? `.a { { } }` (empty) and `.a { , .b { } }`
     * (empty item in the list) are skipped, like the browser, with a warning
     */
    const valid = (node) => {
        const query = normalize(node.prelude).trim()
        const parts = splitSafe(query, ICSS.COMMA)
        if (parts.every(part => /[^\s>+~|]/.test(part))) return true

        warnings.push({ line: node.line, message: parts.length > 1 ? 'empty item in selector list' : 'empty selector', query })
        return false
    }
    const isRule = node => node.type == 'rule' && valid(node)
    const isDeclaration = node => node.type == 'declaration'

    /**
     * declaration -> Rule (`prop: value`), `null` if invalid
     */
    const rule = (node) => {
        const declaration = normalize(node.text)
        if (declaration.trim() == ICSS.EMPTY || declaration.includes(ICSS.BRACKET.EMPTY)) return null

        // property is before the first `:` (values can have `:`, ex: `url(http://...)`)
        const [ prop, ...value ] = splitSafe(declaration, ICSS.DOTS)
        const property = prop.trim(), values = value.join(ICSS.DOTS).trim()
        if (property == ICSS.EMPTY || values == ICSS.EMPTY) return null

        const item = new Rule(property, values)
        nodes.set(node, item)
        return item
    }

    const rules = (children) => (children || []).filter(isDeclaration).map(rule).filter(r => r)

    /**
     * selectors of a query (`a, b`), resolved with the parent selectors (css nesting)
     */
    const selectors = (query, parents = null) => parents
        ? parents.flatMap(parent => splitSafe(query, ICSS.COMMA).map(child => Selector.nest(parent, child)))
        : splitSafe(query, ICSS.COMMA).map(s => new Selector(s.trim()))

    /**
     * rule node (`query { ... }`) -> BlockRule
     * a block can have nested blocks and at-rules (css nesting):
     * - parent: `nesting: true`, `children` (queries of nested blocks), `blocks`
     *   and `statements` (nested at-rules, ex: `@media` inside the block)
     * - nested block: `nested: true`, `query` as written (`&:hover`) and
     *   `selectors` resolved with the parent (`.card:hover`)
     * @param {object} node
     * @param {Selector[]|null} parents selectors of the parent block
     * @param {string|null} query query already resolved (blocks of nested at-rules)
     */
    const block = (node, parents = null, query = null) => {
        query = query ?? normalize(node.prelude).trim()
        const own = selectors(query, parents)
        const item = new BlockRule({ query, selectors: own, rules: rules(node.children) })
        nodes.set(node, item)
        if (parents) item.nested = true

        const children = (node.children || []).filter(n => isRule(n) || (n.type == 'atrule' && n.children))
        if (children.length == 0) return item

        const blocks = children.filter(n => n.type == 'rule').map(n => block(n, own))
        const atrules = children.filter(n => n.type == 'atrule')

        item.nesting = true
        item.children = blocks.map(b => b.query)
        item.blocks = blocks
        if (atrules.length > 0) {
            const statements = {}
            atrules.forEach(n => {
                const found = statement(n, own)
                if (!found) return
                ;(statements[found.list] = statements[found.list] || []).push(found.item)
            })
            item.statements = statements
        }

        return item
    }

    /**
     * unknown at-rule (`@-ms-viewport { ... }`) -> block with query `@name prelude`
     */
    const unknownBlock = (node, parents = null) => {
        unknown.add(node)
        const query = normalize(`${ICSS.AT}${node.name} ${node.prelude}`).trim()
        const item = block(node, parents, query)
        nodes.delete(node)
        return item
    }

    /**
     * content of a group (`@media`, `@supports`, ...): blocks and statements
     * inside a block (css nesting), the declarations and blocks are resolved
     * with the parent selectors:
     *   `.card { @media (x) { color: red; .title { } } }` ->
     *     blocks: [ `.card { color: red }`, `.card .title { }` ]
     */
    const group = (children, parents = null) => {
        const blocks = [], statements = emptyStatements()
        children = children || []

        if (parents) {
            const declarations = children.filter(isDeclaration)
            if (declarations.length > 0) {
                const query = parents.map(p => p.name).join(', ')
                blocks.push(new BlockRule({ query, selectors: selectors(query), rules: rules(declarations) }))
            }
        }

        children.forEach(n => {
            if (n.type == 'rule') {
                if (!valid(n)) return
                if (!parents) return blocks.push(block(n))
                const query = parents.flatMap(p => splitSafe(normalize(n.prelude).trim(), ICSS.COMMA)
                    .map(child => Selector.nest(p, child).name)).join(', ')
                return blocks.push(block(n, null, query))
            }
            if (n.type != 'atrule') return

            const found = statement(n, parents)
            if (found) return statements[found.list].push(found.item)
            if (n.children) blocks.push(unknownBlock(n))
        })

        return { blocks, statements }
    }

    /**
     * at-rule of a descriptors statement (`@top-center { ... }` inside `@page`)
     */
    const descriptors = (node) => ({
        type: node.name,
        ...new DescriptorsRule(normalize(node.prelude).trim(), content(node, IStatementType.DESCRIPTORS)),
    })

    /**
     * content of a statement by its type
     */
    const content = (node, type, parents = null) => {
        if (GROUPS.includes(type)) return group(node.children, parents)
        if (type == IStatementType.KEYFRAMES)
            return { blocks: (node.children || []).filter(isRule).map(n => block(n)) }
        if (type == IStatementType.DESCRIPTORS || type == IStatementType.NESTED_AT_RULES) return {
            rules: rules(node.children),
            atrules: (node.children || []).filter(n => n.type == 'atrule' && n.children).map(descriptors),
        }
        return undefined
    }

    /**
     * at-rule node -> statement (`null` if the at-rule is unknown)
     * @returns {{list: string, item: object}|null}
     */
    const statement = (node, parents = null) => {
        const found = statementOf(node.name)
        if (!found) return null

        const { statement: { LIST, TYPE, FORMS = [] }, Rule: StatementRule, vendor } = found
        const prelude = normalize(node.prelude).trim()
        // `@layer a;` (statement) or `@layer a { }` (group)
        const type = node.children == null && FORMS.includes(IStatementType.STATEMENT) ? IStatementType.STATEMENT : TYPE

        const item = new StatementRule(prelude, content(node, type, parents))
        if (vendor) item.vendor = vendor
        nodes.set(node, item)
        return { list: LIST, item }
    }

    // stylesheet
    const statements = emptyStatements(), blocks = []
    tree.nodes.forEach(node => {
        if (node.type == 'rule') return valid(node) && blocks.push(block(node))
        if (node.type != 'atrule') return

        const found = statement(node)
        if (found) return statements[found.list].push(found.item)
        if (node.children) blocks.push(unknownBlock(node))
    })

    return {
        comments: comments(text, tree),
        css: css(text, tree),
        statements,
        blocks,
        variables: variables(blocks, statements),
        warnings: warnings.sort((a, b) => a.line - b.line),
        tree, nodes, unknown,
    }
}


/**
 * comments of the css text
 * @param {string} text
 * @param {object} tree
 * @returns {CommentBlock[]}
 */
const comments = (text, tree) => tree.comments.map(c => {
    const body = c.text.replace(/\r/g, ICSS.EMPTY)
    const first = c.line
    const last = first + body.split(ICSS.BREAK_LINE).length - 1
    const line = first == last ? first : Array.from({ length: last - first + 1 }, (_, i) => first + i)

    return new CommentBlock(body, line, [c.start, c.end])
})


/**
 * css text without comments and statements, normalized (`Stylesheet.css`)
 * @param {string} text
 * @param {object} tree
 * @returns {string}
 */
const css = (text, tree) => {
    let clean = ICSS.EMPTY, last = 0
    tree.comments.forEach(c => {
        clean += text.slice(last, c.start)
        last = c.end
    })
    clean = normalize(clean + text.slice(last)).trim()

    // statements at the top level are removed (their content is in `statements`)
    let rest = ICSS.EMPTY, from = 0
    tokenize(clean).nodes
        .filter(node => node.type == 'atrule' && statementOf(node.name))
        .forEach(node => {
            rest += clean.slice(from, node.start)
            from = node.end
        })

    return rest + clean.slice(from)
}


/**
 * variables (`--name: value`) of the blocks and of the statement blocks
 * @param {BlockRule[]} blocks
 * @param {object} statements
 * @returns {VariableRule[]}
 */
const variables = (blocks, statements) => {
    const list = []
    const variable = (rule, block, statement = null, kind = null) => {
        // nested blocks: the scope is the resolved selector (`&:hover` -> `.card:hover`)
        const scope = block.nested ? block.selectors.map(s => s.name).join(', ') : block.query
        const item = new VariableRule(rule.prop, rule.value, scope, kind)
        // references (non-enumerable: keeps JSON output the same)
        Object.defineProperty(item, 'references', {
            value: { block, rule, statement, usages: [] }, writable: true, configurable: true
        })
        return item
    }

    // blocks and their nested blocks (css nesting)
    const walk = (items, statement = null, kind = null) => items.forEach(b => {
        b.rules.filter(r => r.prop.startsWith(ICSS.VARIABLE))
            .forEach(r => list.push(variable(r, b, statement, kind)))
        if (b.blocks) walk(b.blocks, statement, kind)
    })

    walk(blocks)
    Object.entries(statements).forEach(([kind, items]) => items.forEach(statement => {
        if (statement.blocks) walk(statement.blocks, statement, kind)
    }))

    return list
}


export default build
