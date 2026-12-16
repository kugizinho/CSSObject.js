import ICSS from "../enums/ICSS.js"
import ICSSStatments from "../enums/ICSSStatments.js"
import KeyframeRule from "../rules/KeyframeRule.js"


/** statment key (as written after `@`) -> statments list name (ex: `font-face` -> `fontfaces`) */
const STATMENTS = Object.fromEntries(Object.values(ICSSStatments).map(({ KEY, LIST }) => [KEY, LIST]))

/** selectors that make a variable global */
const GLOBAL_SCOPES = [':root', 'html', '*']

/** trailing pseudos of a selector: `:hover`, `::before`, `:not(.a)`, `@click`, `@keydown(Enter)` */
const TRAILING_PSEUDOS = /((::?|@)[a-zA-Z-]+(\([^)]*\))?)+$/


/**
 * define a non-enumerable `references` property
 * (keeps `JSON.stringify` working, references are circular)
 * @param {object} target
 * @param {object} references
 * @returns {object} references
 */
/** own rules of a statment (`rules` is a parser method on statments with blocks) */
const rulesOf = target => Array.isArray(target?.rules) ? target.rules : null

const reference = (target, references) => {
    if (!target) return null
    if (!target.references)
        Object.defineProperty(target, 'references', { value: {}, writable: true, configurable: true })

    return Object.assign(target.references, references)
}


/**
 * Class ReferencesParser to CSSParser
 * links comments, statments, variables and blocks between them
 * @class ReferencesParser
 */
const ReferencesParser = (Base) => class extends Base {

    /**
     * build all references of parsed stylesheet
     * @param {string} cssText original css text (with comments)
     */
    references(cssText) {
        const blocks = this.__blocksOf()

        blocks.forEach(({ block, statment, parent }) => {
            reference(block, {
                statment, parent, children: block.blocks || [],
                comments: [], variables: [], repeated: [], base: [], pseudos: [],
            })
            block.rules.forEach(rule => reference(rule, { block, statment, comments: [], variables: [] }))
        })

        this.__statmentsOf(true).forEach(({ statment }) => {
            reference(statment, { blocks: statment.blocks || [], comments: [] })
            ;(rulesOf(statment) || []).forEach(rule => reference(rule, { block: null, statment, comments: [], variables: [] }))
        })

        this.__variableReferences(blocks)
        this.__repeatedReferences(blocks)
        this.__commentReferences(cssText)

        return this
    }

    /**
     * all blocks of stylesheet with their statment
     * @private
     * @returns {{block: BlockRule, statment: object|null}[]}
     */
    __blocksOf() {
        return this.__walk().blocks
    }

    /**
     * walk all blocks and statments: nested blocks (css nesting),
     * statments inside groups and statments inside blocks
     * @private
     * @returns {{blocks: {block, statment, parent}[], statments: {kind, statment}[]}}
     */
    __walk() {
        const blocks = [], statments = []

        const visitBlocks = (list, statment, parent) => (list || []).forEach(block => {
            blocks.push({ block, statment, parent })
            visitBlocks(block.blocks, statment, block)
            visitStatments(block.statments, block)
        })
        const visitStatments = (lists, parent = null) => Object.keys(lists || {}).forEach(kind =>
            lists[kind].forEach(statment => {
                statments.push({ kind, statment })
                visitBlocks(statment.blocks, statment, parent)
                visitStatments(statment.statments, parent)
            }))

        visitBlocks(this.blocks, null, null)
        visitStatments(this.statments)
        return { blocks, statments }
    }

    /**
     * statment key of a prelude (`@media screen` -> `media`)
     * @private
     */
    __statmentKey(prelude) {
        let name = prelude.slice(1).split(/[\s({;]/).shift()
        const vendor = ICSS.VENDORS.find(v => name.startsWith(v))
        if (vendor) name = name.slice(vendor.length) // `@-webkit-keyframes` -> `keyframes`
        return name in STATMENTS ? name : null
    }

    /**
     * all statments of stylesheet with their kind
     * @private
     */
    __statmentsOf(nested = false) {
        if (nested) return this.__walk().statments
        return Object.keys(this.statments || {}).flatMap(kind =>
            this.statments[kind].map(statment => ({ kind, statment })))
    }

    /**
     * variable names used in a rule value (`var(--name)`)
     * @private
     * @param {*} value rule value (string, array or FunctionRule)
     * @returns {string[]}
     */
    __variablesUsed(value) {
        if (value == null) return []
        if (Array.isArray(value)) return value.flatMap(v => this.__variablesUsed(v))
        if (typeof value == 'object') {
            const inner = this.__variablesUsed(value.value)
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
     * - `variable.references` -> { block, rule, statment, usages }
     * - `rule.references.variables` -> declarations of the variables used (closest first)
     * @private
     */
    __variableReferences(blocks) {
        const variables = this.variables || []
        variables.forEach(v => reference(v, { usages: [] }))

        // index built once: '--name' -> declarations (in document order)
        const byName = new Map()
        variables.forEach(v => {
            if (!byName.has(v.name)) byName.set(v.name, [])
            byName.get(v.name).push(v)
        })

        const rules = [
            ...blocks.flatMap(({ block }) => block.rules),
            ...this.__statmentsOf(true).flatMap(({ statment }) => rulesOf(statment) || []),
        ]

        rules.forEach(rule => {
            const names = [...new Set(this.__variablesUsed(rule.value))]
            const { block, statment } = rule.references

            const distance = v => {
                if (v.references.block == block) return 0
                if (v.references.statment == statment && v.scope == block?.query) return 1
                if (GLOBAL_SCOPES.includes(v.scope) && !v.references.statment) return 2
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
     * base selector without trailing pseudos (`.btn:hover@click` -> `.btn`)
     * @param {string} selector
     * @returns {string}
     */
    baseSelector(selector) {
        return selector.trim().replace(TRAILING_PSEUDOS, ICSS.EMPTY).trim()
    }

    /**
     * references of blocks "repeated" and with pseudo:
     * - `repeated` -> other blocks with the same selector
     * - `base` -> blocks of the selector without pseudo (`.btn:hover` -> `.btn`)
     * - `pseudos` -> blocks of the same selector with pseudo (`.btn` -> `.btn:hover`, `.btn@click`)
     * @private
     */
    __repeatedReferences(blocks) {
        // keyframe selectors (`from`, `50%`) belong to their animation only
        const list = blocks.filter(({ statment }) => !(statment instanceof KeyframeRule))
        const selectorsOf = block => block.selectors.map(s => s.name.trim())

        // indexes built once (no block x block comparison):
        //   bySelector: '.btn' -> blocks with `.btn`
        //   byBase:     '.btn' -> blocks with a pseudo of `.btn` (`.btn:hover`, `.btn@click`)
        const position = new Map(), bySelector = new Map(), byBase = new Map(), bases = new Map()
        const baseOf = s => {
            if (!bases.has(s)) bases.set(s, this.baseSelector(s))
            return bases.get(s)
        }
        const push = (map, key, block) => {
            if (!map.has(key)) map.set(key, [])
            const items = map.get(key)
            if (items[items.length - 1] != block) items.push(block)
        }

        list.forEach(({ block }, index) => {
            position.set(block, index)
            selectorsOf(block).forEach(s => {
                push(bySelector, s, block)
                if (baseOf(s) != s) push(byBase, baseOf(s), block)
            })
        })

        // blocks of the lists, without duplicates and itself, in document order
        const collect = (lists, self) => {
            const found = new Set()
            lists.forEach(items => (items || []).forEach(b => { if (b != self) found.add(b) }))
            return [...found].sort((a, b) => position.get(a) - position.get(b))
        }

        list.forEach(({ block }) => {
            const own = selectorsOf(block)
            const withPseudo = own.filter(s => baseOf(s) != s && baseOf(s) != ICSS.EMPTY)

            block.references.repeated = collect(own.map(s => bySelector.get(s)), block)
            block.references.base = collect(withPseudo.map(s => bySelector.get(baseOf(s))), block)
            block.references.pseudos = collect(own.map(s => byBase.get(s)), block)
        })
    }

    /**
     * reference to comment block:
     * - inside a block: the rule on the same line (trailing comment) or the next rule
     * - outside: the next block or statment
     * - `comment.references` -> { block, rule, statment }
     * - `block.references.comments`, `rule.references.comments`, `statment.references.comments`
     * @private
     */
    __commentReferences(cssText) {
        const comments = this.comments || []
        if (!cssText || comments.length == 0) return
        comments.forEach(c => reference(c, { block: null, rule: null, statment: null }))

        const normalize = text => ICSS.NORMALIZE(text).trim()
        // line of a position: start of each line computed once + binary search
        const lineStarts = [0]
        for (let c = 0; c < cssText.length; c++)
            if (cssText[c] == ICSS.BREAK_LINE) lineStarts.push(c + 1)
        const lineOf = index => {
            let low = 0, high = lineStarts.length - 1
            while (low < high) {
                const mid = (low + high + 1) >> 1
                if (lineStarts[mid] <= index) low = mid
                else high = mid - 1
            }
            return low + 1
        }

        // parsed objects, consumed in document order
        const queuesOf = statments => Object.fromEntries(Object.keys(statments || {})
            .map(kind => [kind, [...statments[kind]]]))
        const queues = queuesOf(this.statments)
        // statments are taken from the parent (statment or block) or the stylesheet
        const takeStatment = key => {
            const top = stack[stack.length - 1]
            const from = top ? top.queues : queues
            return (from?.[STATMENTS[key]] || []).shift() || null
        }
        const topBlocks = [...(this.blocks || [])]
        const takeBlock = (list, query) => {
            const i = list.findIndex(b => b.query == query)
            return i < 0 ? null : list.splice(0, i + 1).pop()
        }
        const takeRule = (rules, prop) => {
            const i = rules.findIndex(r => r.prop == prop)
            return i < 0 ? null : rules.splice(0, i + 1).pop()
        }

        // scanner state
        const stack = []               // { type: 'block'|'statment', target, rules, lastRule, lastLine, blocks }
        const waitingNext = []         // comments waiting the next block/statment of a level
        let pending = '', commentIndex = 0, i = 0

        const link = (comment, { block = null, rule = null, statment = null }) => {
            if (!comment) return
            Object.assign(comment.references, { block, rule, statment })
            ;[block, rule, statment].forEach(t => t && t.references && t.references.comments.push(comment))
        }
        const parentStatment = () => [...stack].reverse().find(s => s.type == 'statment')?.target || null
        const flushWaiting = (depth, target) => {
            for (let w = waitingNext.length - 1; w >= 0; w--) {
                if (waitingNext[w].depth != depth) continue
                const { comment, kind } = waitingNext.splice(w, 1)[0]
                if (kind == 'rule') link(comment, { block: target.block, rule: target.rule, statment: target.statment })
                else link(comment, target)
            }
        }
        const closeDeclaration = () => {
            const top = stack[stack.length - 1]
            const text = normalize(pending)
            pending = ''
            if (!top || !text.includes(ICSS.DOTS) || top.rules == null) return
            const prop = text.split(ICSS.DOTS).shift().trim()
            const rule = takeRule(top.rules, prop)
            if (!rule) return
            top.lastRule = rule
            top.lastLine = lineOf(i)
            flushWaiting(stack.length, { block: top.type == 'block' ? top.target : null, rule, statment: top.type == 'statment' ? top.target : parentStatment() })
        }

        while (i < cssText.length) {
            // strings: `{`, `}`, `;` and `/*` inside them are just text
            if (cssText[i] == '"' || cssText[i] == "'") {
                const quote = cssText[i]
                let end = i + 1
                while (end < cssText.length && cssText[end] != quote) end += cssText[end] == '\\' ? 2 : 1
                pending += cssText.slice(i, end + 1)
                i = end + 1
                continue
            }

            if (cssText.startsWith(ICSS.COMMENT.BEGIN, i)) {
                const comment = comments[commentIndex++]
                const end = comment?.offset ? comment.offset[1] : (cssText.indexOf(ICSS.COMMENT.END, i) + 2 || cssText.length)
                const top = stack[stack.length - 1]

                if (top && top.rules != null) {
                    // inside rules: trailing comment of last rule, or comment of the next rule
                    const sameLine = top.lastRule && top.lastLine == lineOf(i) && normalize(pending) == ''
                    const statment = top.type == 'statment' ? top.target : parentStatment()
                    const block = top.type == 'block' ? top.target : null
                    if (sameLine) link(comment, { block, rule: top.lastRule, statment })
                    else waitingNext.push({ comment, depth: stack.length, kind: 'rule', fallback: { block, statment } })
                } else {
                    waitingNext.push({ comment, depth: stack.length, kind: 'next' })
                }

                i = end
                continue
            }

            const char = cssText[i]

            if (char == ICSS.BLOCK.BEGIN) {
                const prelude = normalize(pending)
                pending = ''
                const top = stack[stack.length - 1]

                if (prelude.startsWith(ICSS.AT)) {
                    const key = this.__statmentKey(prelude)
                    const statment = key ? takeStatment(key) : null
                    const entry = {
                        type: 'statment', target: statment,
                        blocks: statment?.blocks ? [...statment.blocks] : null,
                        rules: rulesOf(statment) ? [...rulesOf(statment)] : null,
                        queues: queuesOf(statment?.statments),
                    }
                    stack.push(entry)
                    flushWaiting(stack.length - 1, { statment })
                } else {
                    const list = top ? (top.blocks || []) : topBlocks
                    const block = takeBlock(list, prelude)
                    stack.push({
                        type: 'block', target: block, rules: block ? [...block.rules] : [],
                        blocks: block?.blocks ? [...block.blocks] : [],  // nested blocks (css nesting)
                        queues: queuesOf(block?.statments),               // statments inside the block
                    })
                    flushWaiting(stack.length - 1, { block, statment: block?.references?.statment || parentStatment() })
                }
            } else if (char == ICSS.BLOCK.END) {
                closeDeclaration()
                // comments waiting something that never came: link to the block/statment itself
                const closing = stack[stack.length - 1]
                for (let w = waitingNext.length - 1; w >= 0; w--) {
                    if (waitingNext[w].depth != stack.length) continue
                    const { comment, kind, fallback } = waitingNext.splice(w, 1)[0]
                    if (kind == 'rule') link(comment, fallback)
                    else if (closing?.type == 'statment') link(comment, { statment: closing.target })
                    else if (closing) link(comment, { block: closing.target, statment: parentStatment() })
                }
                stack.pop()
            } else if (char == ICSS.SEMICOLON) {
                const top = stack[stack.length - 1]
                if (top && top.rules != null) closeDeclaration()
                else {
                    // statment without block (`@import`, `@charset`)
                    const prelude = normalize(pending)
                    pending = ''
                    const key = this.__statmentKey(prelude)
                    if (key) flushWaiting(stack.length, { statment: takeStatment(key) })
                }
            } else {
                pending += char
            }
            i++
        }
    }
}


export default ReferencesParser
