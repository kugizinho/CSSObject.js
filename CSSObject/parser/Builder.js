import ICSS from "../enums/ICSS.js"
import IStatementType from "../enums/IStatementType.js"
import Rule from "../rules/Rule.js"
import BlockRule from "../rules/BlockRule.js"
import VariableRule from "../rules/VariableRule.js"
import DescriptorsRule from "../rules/groups/DescriptorsRule.js"
import Selector from "../queries/Selector.js"
import CommentBlock from "./CommentBlock.js"
import Tokenizer from "./Tokenizer.js"
import Statements from "./Statements.js"
import Text from "../utils/Text.js"


/** statement types with blocks and nested statements (`@media`, `@layer`, ...) */
const GROUPS = [IStatementType.GROUP, IStatementType.CONDITIONAL_GROUP]


/**
 * Class Builder
 * builds the stylesheet objects from the tokenizer tree
 *
 *   new Tokenizer(css) -> tree (rule/atrule/declaration/comment nodes with positions)
 *   new Builder(css)   -> { comments, css, statements, blocks, variables, warnings }
 *
 * `nodes` keeps the object built for each node (used by the references)
 * @class Builder
 */
class Builder {

    /**
     * Initialize Builder
     * @param {string} cssText
     */
    constructor(cssText) {
        this.text = cssText || ICSS.EMPTY
        this.tree = new Tokenizer(this.text)
        /** node -> Rule | BlockRule | statement */
        this.nodes = new Map()
        /** at-rules not in `ICSSStatements` (read as blocks) */
        this.unknown = new Set()
        /** invalid parts that were skipped (`{ line, message, query }`) */
        this.warnings = []

        this.statements = Statements.empty()
        this.blocks = []
        this.tree.nodes.forEach(node => this.__topLevel(node))

        this.comments = this.__comments()
        this.css = this.__css()
        this.variables = this.__variables()
        this.warnings.sort((a, b) => a.line - b.line)
    }

    /**
     * item at the top level of the stylesheet
     * @private
     * @param {object} node
     */
    __topLevel(node) {
        if (node.type == 'rule') {
            if (this.__valid(node)) this.blocks.push(this.__block(node))
            return
        }
        if (node.type != 'atrule') return

        const found = this.__statement(node)
        if (found) return this.statements[found.list].push(found.item)
        if (node.children) this.blocks.push(this.__unknownBlock(node))
    }

    /**
     * rule node with a valid selector? `.a { { } }` (empty) and `.a { , .b { } }`
     * (empty item in the list) are skipped, like the browser, with a warning
     * @private
     * @param {object} node
     * @returns {boolean}
     */
    __valid(node) {
        const query = Text.normalize(node.prelude).trim()
        const parts = Text.splitSafe(query, ICSS.COMMA)
        if (parts.every(part => /[^\s>+~|]/.test(part))) return true

        this.warnings.push({ line: node.line, message: parts.length > 1 ? 'empty item in selector list' : 'empty selector', query })
        return false
    }

    /**
     * rule node with a valid selector
     * @private
     */
    __isRule(node) {
        return node.type == 'rule' && this.__valid(node)
    }

    /**
     * declaration -> Rule (`prop: value`), `null` if invalid
     * @private
     * @param {object} node
     * @returns {Rule|null}
     */
    __rule(node) {
        const declaration = Text.normalize(node.text)
        if (declaration.trim() == ICSS.EMPTY || declaration.includes(ICSS.BRACKET.EMPTY)) return null

        // property is before the first `:` (values can have `:`, ex: `url(http://...)`)
        const [ prop, ...value ] = Text.splitSafe(declaration, ICSS.DOTS)
        const property = prop.trim(), values = value.join(ICSS.DOTS).trim()
        if (property == ICSS.EMPTY || values == ICSS.EMPTY) return null

        const item = new Rule(property, values)
        this.nodes.set(node, item)
        return item
    }

    /**
     * rules of the declarations of a list of nodes
     * @private
     * @param {object[]|null} children
     * @returns {Rule[]}
     */
    __rules(children) {
        return (children || []).filter(node => node.type == 'declaration').map(node => this.__rule(node)).filter(rule => rule)
    }

    /**
     * selectors of a query (`a, b`), resolved with the parent selectors (css nesting)
     * @private
     * @param {string} query
     * @param {Selector[]|null} parents
     * @returns {Selector[]}
     */
    __selectors(query, parents = null) {
        return parents
            ? parents.flatMap(parent => Text.splitSafe(query, ICSS.COMMA).map(child => Selector.nest(parent, child)))
            : Text.splitSafe(query, ICSS.COMMA).map(selector => new Selector(selector.trim()))
    }

    /**
     * rule node (`query { ... }`) -> BlockRule
     * a block can have nested blocks and at-rules (css nesting):
     * - parent: `nesting: true`, `children` (queries of nested blocks), `blocks`
     *   and `statements` (nested at-rules, ex: `@media` inside the block)
     * - nested block: `nested: true`, `query` as written (`&:hover`) and
     *   `selectors` resolved with the parent (`.card:hover`)
     * @private
     * @param {object} node
     * @param {Selector[]|null} parents selectors of the parent block
     * @param {string|null} query query already resolved (blocks of nested at-rules)
     * @returns {BlockRule}
     */
    __block(node, parents = null, query = null) {
        query = query ?? Text.normalize(node.prelude).trim()
        const own = this.__selectors(query, parents)
        const item = new BlockRule({ query, selectors: own, rules: this.__rules(node.children) })
        this.nodes.set(node, item)
        if (parents) item.nested = true

        const children = (node.children || []).filter(child => this.__isRule(child) || (child.type == 'atrule' && child.children))
        if (children.length == 0) return item

        const blocks = children.filter(child => child.type == 'rule').map(child => this.__block(child, own))
        const atrules = children.filter(child => child.type == 'atrule')

        item.nesting = true
        item.children = blocks.map(block => block.query)
        item.blocks = blocks
        if (atrules.length > 0) {
            const statements = {}
            atrules.forEach(child => {
                const found = this.__statement(child, own)
                if (!found) return
                ;(statements[found.list] = statements[found.list] || []).push(found.item)
            })
            item.statements = statements
        }

        return item
    }

    /**
     * unknown at-rule (`@-ms-viewport { ... }`) -> block with query `@name prelude`
     * @private
     * @param {object} node
     * @param {Selector[]|null} parents
     * @returns {BlockRule}
     */
    __unknownBlock(node, parents = null) {
        this.unknown.add(node)
        const query = Text.normalize(`${ICSS.AT}${node.name} ${node.prelude}`).trim()
        const item = this.__block(node, parents, query)
        this.nodes.delete(node)
        return item
    }

    /**
     * content of a group (`@media`, `@supports`, ...): blocks and statements
     * inside a block (css nesting), the declarations and blocks are resolved
     * with the parent selectors:
     *   `.card { @media (x) { color: red; .title { } } }` ->
     *     blocks: [ `.card { color: red }`, `.card .title { }` ]
     * @private
     * @param {object[]|null} children
     * @param {Selector[]|null} parents
     * @returns {{blocks: BlockRule[], statements: object}}
     */
    __group(children, parents = null) {
        const blocks = [], statements = Statements.empty()
        children = children || []

        if (parents) {
            const declarations = children.filter(child => child.type == 'declaration')
            if (declarations.length > 0) {
                const query = parents.map(parent => parent.name).join(', ')
                blocks.push(new BlockRule({ query, selectors: this.__selectors(query), rules: this.__rules(declarations) }))
            }
        }

        children.forEach(child => {
            if (child.type == 'rule') {
                if (!this.__valid(child)) return
                if (!parents) return blocks.push(this.__block(child))
                const query = parents.flatMap(parent => Text.splitSafe(Text.normalize(child.prelude).trim(), ICSS.COMMA)
                    .map(selector => Selector.nest(parent, selector).name)).join(', ')
                return blocks.push(this.__block(child, null, query))
            }
            if (child.type != 'atrule') return

            const found = this.__statement(child, parents)
            if (found) return statements[found.list].push(found.item)
            if (child.children) blocks.push(this.__unknownBlock(child))
        })

        return { blocks, statements }
    }

    /**
     * at-rule of a descriptors statement (`@top-center { ... }` inside `@page`)
     * @private
     * @param {object} node
     * @returns {object}
     */
    __descriptors(node) {
        return {
            type: node.name,
            ...new DescriptorsRule(Text.normalize(node.prelude).trim(), this.__content(node, IStatementType.DESCRIPTORS)),
        }
    }

    /**
     * content of a statement by its type
     * @private
     * @param {object} node
     * @param {string} type `IStatementType`
     * @param {Selector[]|null} parents
     * @returns {object|undefined}
     */
    __content(node, type, parents = null) {
        if (GROUPS.includes(type)) return this.__group(node.children, parents)
        if (type == IStatementType.KEYFRAMES)
            return { blocks: (node.children || []).filter(child => this.__isRule(child)).map(child => this.__block(child)) }
        if (type == IStatementType.DESCRIPTORS || type == IStatementType.NESTED_AT_RULES) return {
            rules: this.__rules(node.children),
            atrules: (node.children || []).filter(child => child.type == 'atrule' && child.children).map(child => this.__descriptors(child)),
        }
        return undefined
    }

    /**
     * at-rule node -> statement (`null` if the at-rule is unknown)
     * @private
     * @param {object} node
     * @param {Selector[]|null} parents
     * @returns {{list: string, item: object}|null}
     */
    __statement(node, parents = null) {
        const found = Statements.of(node.name)
        if (!found) return null

        const { statement: { LIST, TYPE, FORMS = [] }, Rule: StatementRule, vendor } = found
        const prelude = Text.normalize(node.prelude).trim()
        // `@layer a;` (statement) or `@layer a { }` (group)
        const type = node.children == null && FORMS.includes(IStatementType.STATEMENT) ? IStatementType.STATEMENT : TYPE

        const item = new StatementRule(prelude, this.__content(node, type, parents))
        if (vendor) item.vendor = vendor
        this.nodes.set(node, item)
        return { list: LIST, item }
    }

    /**
     * comments of the css text
     * @private
     * @returns {CommentBlock[]}
     */
    __comments() {
        return this.tree.comments.map(comment => {
            const body = comment.text.replace(/\r/g, ICSS.EMPTY)
            const first = comment.line
            const last = first + body.split(ICSS.BREAK_LINE).length - 1
            const line = first == last ? first : Array.from({ length: last - first + 1 }, (_, i) => first + i)

            return new CommentBlock(body, line, [comment.start, comment.end])
        })
    }

    /**
     * css text without comments and statements, normalized (`Stylesheet.css`)
     * @private
     * @returns {string}
     */
    __css() {
        let clean = ICSS.EMPTY, last = 0
        this.tree.comments.forEach(comment => {
            clean += this.text.slice(last, comment.start)
            last = comment.end
        })
        clean = Text.normalize(clean + this.text.slice(last)).trim()

        // statements at the top level are removed (their content is in `statements`)
        let rest = ICSS.EMPTY, from = 0
        new Tokenizer(clean).nodes
            .filter(node => node.type == 'atrule' && Statements.of(node.name))
            .forEach(node => {
                rest += clean.slice(from, node.start)
                from = node.end
            })

        return rest + clean.slice(from)
    }

    /**
     * variables (`--name: value`) of the blocks and of the statement blocks
     * @private
     * @returns {VariableRule[]}
     */
    __variables() {
        const list = []
        const variable = (rule, block, statement = null, kind = null) => {
            // nested blocks: the scope is the resolved selector (`&:hover` -> `.card:hover`)
            const scope = block.nested ? block.selectors.map(selector => selector.name).join(', ') : block.query
            const item = new VariableRule(rule.prop, rule.value, scope, kind)
            // references (non-enumerable: keeps JSON output the same)
            Object.defineProperty(item, 'references', {
                value: { block, rule, statement, usages: [] }, writable: true, configurable: true
            })
            return item
        }

        // blocks and their nested blocks (css nesting)
        const walk = (blocks, statement = null, kind = null) => blocks.forEach(block => {
            block.rules.filter(rule => rule.prop.startsWith(ICSS.VARIABLE))
                .forEach(rule => list.push(variable(rule, block, statement, kind)))
            if (block.blocks) walk(block.blocks, statement, kind)
        })

        walk(this.blocks)
        Object.entries(this.statements).forEach(([kind, items]) => items.forEach(statement => {
            if (statement.blocks) walk(statement.blocks, statement, kind)
        }))

        return list
    }

}


export default Builder
