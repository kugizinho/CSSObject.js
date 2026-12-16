import ICSS from "../enums/ICSS.js"
import KeyframeRule from "../rules/KeyframeRule.js"
import RepeatGroup from "./RepeatGroup.js"


/** selectors that make a variable global */
const GLOBAL_SCOPES = [':root', 'html', '*']

/** trailing pseudos of a selector: `:hover`, `::before`, `:not(.a)`, `@click`, `@keydown(Enter)` */
const TRAILING_PSEUDOS = /((::?|@)[a-zA-Z-]+(\([^)]*\))?)+$/


/**
 * base selector without trailing pseudos (`.btn:hover@click` -> `.btn`)
 * @param {string} selector
 * @returns {string}
 */
export const baseSelector = (selector) => selector.trim().replace(TRAILING_PSEUDOS, ICSS.EMPTY).trim()


/** own rules of a statement (descriptors statements, ex: `@font-face`) */
const rulesOf = target => Array.isArray(target?.rules) ? target.rules : null


/**
 * define a non-enumerable `references` property
 * (keeps `JSON.stringify` working, references are circular)
 * @param {object} target
 * @param {object} references
 * @returns {object} references
 */
const reference = (target, references) => {
    if (!target) return null
    if (!target.references)
        Object.defineProperty(target, 'references', { value: {}, writable: true, configurable: true })

    return Object.assign(target.references, references)
}


/**
 * walk all blocks and statements: nested blocks (css nesting),
 * statements inside groups and statements inside blocks
 * @param {object} sheet
 * @returns {{blocks: {block, statement, parent}[], statements: {kind, statement}[]}}
 */
const walk = (sheet) => {
    const blocks = [], statements = []

    const visitBlocks = (list, statement, parent) => (list || []).forEach(block => {
        blocks.push({ block, statement, parent })
        visitBlocks(block.blocks, statement, block)
        visitStatements(block.statements, block)
    })
    const visitStatements = (lists, parent = null) => Object.keys(lists || {}).forEach(kind =>
        lists[kind].forEach(statement => {
            statements.push({ kind, statement })
            visitBlocks(statement.blocks, statement, parent)
            visitStatements(statement.statements, parent)
        }))

    visitBlocks(sheet.blocks, null, null)
    visitStatements(sheet.statements)
    return { blocks, statements }
}


/**
 * build all references of a parsed stylesheet
 * links comments, statements, variables and blocks between them
 * @param {Stylesheet} sheet
 * @param {object} built result of `build()` (tree and objects of each node)
 */
export const references = (sheet, built) => {
    const { blocks, statements } = walk(sheet)

    blocks.forEach(({ block, statement, parent }) => {
        reference(block, {
            statement, parent, children: block.blocks || [],
            comments: [], variables: [], repeated: [], base: [], pseudos: [], groups: [],
        })
        block.rules.forEach(rule => reference(rule, { block, statement, comments: [], variables: [] }))
    })

    statements.forEach(({ statement }) => {
        reference(statement, { blocks: statement.blocks || [], comments: [] })
        ;(rulesOf(statement) || []).forEach(rule => reference(rule, { block: null, statement, comments: [], variables: [] }))
    })

    variableReferences(sheet, blocks, statements)
    repeatedReferences(blocks)
    customMediaReferences(sheet, statements)
    commentReferences(sheet, built)

    return sheet
}


/**
 * variable names used in a rule value (`var(--name)`)
 * @param {*} value rule value (string, array or FunctionRule)
 * @returns {string[]}
 */
const variablesUsed = (value) => {
    if (value == null) return []
    if (Array.isArray(value)) return value.flatMap(variablesUsed)
    if (typeof value == 'object') {
        const inner = variablesUsed(value.value)
        if (value.name == 'var') {
            const first = Array.isArray(value.value) ? value.value[0] : value.value
            if (typeof first == 'string' && first.trim().startsWith(ICSS.VARIABLE))
                return [first.trim(), ...inner.filter(v => v != first.trim())]
        }
        return inner
    }
    return (String(value).match(/var\(\s*(--[\w-]+)/g) || []).map(v => v.replace(/var\(\s*/, ICSS.EMPTY))
}


/**
 * reference to variable:
 * - `variable.references` -> { block, rule, statement, usages }
 * - `rule.references.variables` -> declarations of the variables used (closest first)
 */
const variableReferences = (sheet, blocks, statements) => {
    const variables = sheet.variables || []
    variables.forEach(v => reference(v, { usages: [] }))

    // index built once: '--name' -> declarations (in document order)
    const byName = new Map()
    variables.forEach(v => {
        if (!byName.has(v.name)) byName.set(v.name, [])
        byName.get(v.name).push(v)
    })

    const rules = [
        ...blocks.flatMap(({ block }) => block.rules),
        ...statements.flatMap(({ statement }) => rulesOf(statement) || []),
    ]

    rules.forEach(rule => {
        const names = [...new Set(variablesUsed(rule.value))]
        const { block, statement } = rule.references

        const distance = v => {
            if (v.references.block == block) return 0
            if (v.references.statement == statement && v.scope == block?.query) return 1
            if (GLOBAL_SCOPES.includes(v.scope) && !v.references.statement) return 2
            if (GLOBAL_SCOPES.includes(v.scope)) return 3
            return 4
        }

        names.forEach(name => [...(byName.get(name) || [])]
            .sort((a, b) => distance(a) - distance(b))
            .forEach(v => {
                rule.references.variables.push(v)
                v.references.usages.push(rule)
                if (block && !block.references.variables.includes(v)) block.references.variables.push(v)
            }))
    })
}


/**
 * references of blocks "repeated" and with pseudo:
 * - `repeated` -> other blocks with the same selector
 * - `base` -> blocks of the selector without pseudo (`.btn:hover` -> `.btn`)
 * - `pseudos` -> blocks of the same selector with pseudo (`.btn` -> `.btn:hover`, `.btn@click`)
 * - `groups` -> RepeatGroup of each selector of the block (shared by the blocks)
 * the lists are read from the groups when accessed (memory O(n), not O(n²))
 */
const repeatedReferences = (blocks) => {
    // keyframe selectors (`from`, `50%`) belong to their animation only
    const list = blocks.filter(({ statement }) => !(statement instanceof KeyframeRule))
    const selectorsOf = block => block.selectors.map(s => s.name.trim())

    const position = new Map(), groups = new Map(), bases = new Map()
    const baseOf = s => {
        if (!bases.has(s)) bases.set(s, baseSelector(s))
        return bases.get(s)
    }
    const groupOf = s => {
        if (!groups.has(s)) groups.set(s, new RepeatGroup(s))
        return groups.get(s)
    }
    const add = (items, block) => { if (items[items.length - 1] != block) items.push(block) }

    list.forEach(({ block }, index) => {
        position.set(block, index)
        selectorsOf(block).forEach(s => {
            add(groupOf(s).blocks, block)
            if (baseOf(s) != s) add(groupOf(baseOf(s)).pseudos, block)
        })
    })

    // blocks of the lists, without duplicates and itself, in document order
    const collect = (lists, self) => {
        if (lists.length == 1) return lists[0].filter(b => b != self)
        const found = new Set()
        lists.forEach(items => items.forEach(b => { if (b != self) found.add(b) }))
        return [...found].sort((a, b) => position.get(a) - position.get(b))
    }

    list.forEach(({ block }) => {
        const own = selectorsOf(block).map(groupOf)
        const base = own.map(g => g.selector)
            .filter(s => baseOf(s) != s && baseOf(s) != ICSS.EMPTY)
            .map(s => groupOf(baseOf(s)))
        const references = block.references

        delete references.repeated, delete references.base, delete references.pseudos
        Object.defineProperties(references, {
            groups: { value: own, enumerable: true, writable: true, configurable: true },
            repeated: { get: () => collect(own.map(g => g.blocks), block), enumerable: true, configurable: true },
            base: { get: () => collect(base.map(g => g.blocks), block), enumerable: true, configurable: true },
            pseudos: { get: () => collect(own.map(g => g.pseudos), block), enumerable: true, configurable: true },
        })
    })
}


/**
 * custom media (`@custom-media --narrow (max-width: 30em)`) used in `@media (--narrow)`:
 * - `rule.references.customMedia` -> the `@custom-media` statement (rule of the media query)
 * - `customMedia.references.usages` -> media query rules that use it
 */
const customMediaReferences = (sheet, statements) => {
    const customs = new Map()
    statements.filter(({ kind }) => kind == 'custommedias')
        .forEach(({ statement }) => {
            reference(statement, { usages: [] })
            if (!customs.has(statement.name)) customs.set(statement.name, statement)
        })

    statements.filter(({ kind }) => kind == 'medias').forEach(({ statement }) =>
        (statement.queries || []).forEach(query => (query.rules || []).forEach(rule => {
            if (!rule.prop.startsWith(ICSS.VARIABLE)) return
            const custom = customs.get(rule.prop) || null
            reference(rule, { customMedia: custom })
            if (custom) custom.references.usages.push(rule)
        })))
}


/**
 * reference to comment block (by the positions of the tokenizer tree):
 * - inside rules: the rule on the same line (trailing comment) or the next rule
 * - outside: the next block or statement
 * - inside a rule, block or statement text (ex: `color: /* x *\/ red`): that item
 * - nothing after it: the block or statement where it is
 * - `comment.references` -> { block, rule, statement }
 * - `block.references.comments`, `rule.references.comments`, `statement.references.comments`
 */
const commentReferences = (sheet, { tree, nodes, unknown }) => {
    const comments = sheet.comments || []
    if (comments.length == 0) return
    comments.forEach(c => reference(c, { block: null, rule: null, statement: null }))

    const link = (comment, { block = null, rule = null, statement = null }) => {
        Object.assign(comment.references, { block, rule, statement })
        ;[block, rule, statement].forEach(t => t && t.references && t.references.comments.push(comment))
    }

    // comments inside the text of a node (prelude or declaration) come before it
    const listed = new Set()
    const collect = list => list.forEach(n => {
        if (n.type == 'comment') listed.add(n.index)
        if (n.children) collect(n.children)
    })
    collect(tree.nodes)

    const inside = new Map() // node -> comment indexes inside its text
    const ownerOf = (list, position) => {
        let low = 0, high = list.length - 1
        while (low <= high) {
            const mid = (low + high) >> 1
            const n = list[mid]
            if (position < n.start) high = mid - 1
            else if (position >= n.end) low = mid + 1
            else return n.children && n.children.length > 0
                ? (ownerOf(n.children, position) || n) : n
        }
        return null
    }
    tree.comments.forEach((c, index) => {
        if (listed.has(index)) return
        const owner = ownerOf(tree.nodes, c.start)
        if (!owner) return
        if (!inside.has(owner)) inside.set(owner, [])
        inside.get(owner).push(index)
    })

    /**
     * link the comments of a list of nodes (top level or children of a node)
     * @param {object[]} list
     * @param {object|null} container { type: 'block'|'statement', target, rules }
     * @param {object|null} parentStatement closest statement around
     */
    const visit = (list, container, parentStatement) => {
        const hasRules = container != null && container.rules
        const waiting = []
        let lastRule = null, lastLine = 0

        const flush = target => waiting.splice(0).forEach(comment => link(comment, target))
        const wait = index => {
            const comment = comments[index]
            if (!comment) return
            const line = Array.isArray(comment.line) ? comment.line[0] : comment.line
            // trailing comment of the last rule (`color: red; /* x */`)
            if (hasRules && lastRule && lastLine == line)
                return link(comment, { block: container.type == 'block' ? container.target : null, rule: lastRule, statement: container.type == 'statement' ? container.target : parentStatement })
            waiting.push(comment)
        }

        list.forEach(node => {
            if (node.type == 'comment') return wait(node.index)

            // comments inside the node text wait the node itself
            ;(inside.get(node) || []).forEach(index => { const c = comments[index]; if (c) waiting.push(c) })

            if (node.type == 'declaration') {
                const rule = nodes.get(node)
                if (!hasRules || !rule) return
                flush({ block: container.type == 'block' ? container.target : null, rule, statement: container.type == 'statement' ? container.target : parentStatement })
                lastRule = rule
                lastLine = tree.lineOf(node.end)
                return
            }

            if (node.type == 'rule') {
                const block = nodes.get(node) || null
                const statement = block?.references?.statement || parentStatement
                flush({ block, statement })
                return visit(node.children || [], { type: 'block', target: block, rules: true }, statement)
            }

            // at-rule
            if (node.children == null) {
                // statement without block (`@import`, `@layer a;`)
                const statement = nodes.get(node)
                if (!statement || hasRules) return
                return flush({ statement })
            }

            const statement = unknown.has(node) ? null : (nodes.get(node) || null)
            flush({ statement })
            visit(node.children, { type: 'statement', target: statement, rules: rulesOf(statement) != null }, statement)
        })

        // comments waiting something that never came: the block or statement itself
        if (!container) return
        if (container.type == 'statement') flush({ statement: container.target })
        else flush({ block: container.target, statement: parentStatement })
    }

    visit(tree.nodes, null, null)
}


export default references
