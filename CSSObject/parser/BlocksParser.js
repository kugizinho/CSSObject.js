import ICSS from "../enums/ICSS.js"
import Rule from "../rules/Rule.js"
import Selector from "../queries/Selector.js"
import BlockRule from "../rules/BlockRule.js"
import VariableRule from "../rules/VariableRule.js"
import CommentBlock from "./CommentBlock.js"


/**
 * Class BlocksParser
 * @class BlocksParser
 */
const BlocksParser = (Base) => class extends Base {

    /**
     * get block
     * a block can have nested blocks and at-rules (css nesting):
     *   `.card { color: red; &:hover { color: blue } }`
     * - parent: `nesting: true`, `children` (queries of nested blocks), `blocks`
     *   and `statments` (nested at-rules, ex: `@media` inside the block)
     * - nested block: `nested: true`, `query` as written (`&:hover`) and
     *   `selectors` resolved with the parent (`.card:hover`)
     * @param {string} block block text (`query{body`)
     * @param {Selector[]|null} parents selectors of the parent block (nested block)
     * @returns BlockRule
     */
     block(block, parents = null) {
        let [ query, ...rules ] = ICSS.SPLIT_SAFE(block, ICSS.BLOCK.BEGIN)
        rules = rules.join(ICSS.BLOCK.BEGIN)
        query = query.trim()

        const selectors = parents
            ? parents.flatMap(parent => ICSS.SPLIT_SAFE(query, ICSS.COMMA).map(child => Selector.nest(parent, child)))
            : this.selectors(query)
        const { declarations, nested } = this.nested(rules)

        const blockRule = new BlockRule({ query, selectors, rules: this.rules(declarations) })
        if (parents) blockRule.nested = true
        if (nested.length == 0) return blockRule

        const blocks = nested.filter(n => !n.prelude.startsWith(ICSS.AT))
            .map(n => this.block(`${n.prelude}${ICSS.BLOCK.BEGIN}${n.body}`, selectors))
        const atrules = nested.filter(n => n.prelude.startsWith(ICSS.AT))

        blockRule.nesting = true
        blockRule.children = blocks.map(b => b.query)
        blockRule.blocks = blocks
        if (atrules.length > 0) blockRule.statments = this.__nestedStatments(atrules, selectors)

        return blockRule
    }

    /**
     * split the body of a block in declarations and nested blocks/at-rules
     *   'color: red; &:hover { color: blue }' ->
     *     declarations: 'color: red;', nested: [{ prelude: '&:hover', body: ' color: blue ' }]
     * @param {string} body
     * @returns {{declarations: string, nested: {prelude: string, body: string}[]}}
     */
    nested(body) {
        let declarations = ICSS.EMPTY, segment = ICSS.EMPTY, nested = [], quote = null, i = 0
        body = body || ICSS.EMPTY

        while (i < body.length) {
            const char = body[i]

            if (quote) {
                segment += char
                if (char == '\\') { segment += body[++i] || ''; i++; continue }
                if (char == quote) quote = null
                i++
                continue
            }
            if (char == '"' || char == "'") quote = char

            if (char == ICSS.SEMICOLON) {
                declarations += segment + char
                segment = ICSS.EMPTY
                i++
                continue
            }

            if (char == ICSS.BLOCK.BEGIN) {
                // nested block: from `{` to its closing `}`
                let depth = 0, end = i, q = null
                for (; end < body.length; end++) {
                    const c = body[end]
                    if (q) { if (c == '\\') end++; else if (c == q) q = null; continue }
                    if (c == '"' || c == "'") { q = c; continue }
                    if (c == ICSS.BLOCK.BEGIN) depth++
                    if (c == ICSS.BLOCK.END && --depth == 0) break
                }
                nested.push({ prelude: segment.trim(), body: body.slice(i + 1, end) })
                segment = ICSS.EMPTY
                i = end + 1
                continue
            }

            segment += char
            i++
        }

        return { declarations: declarations + segment, nested }
    }

    /**
     * at-rules inside a block (ex: `.card { @media (x) { color: red } }`):
     * their declarations and blocks are resolved with the parent selectors
     * and read by the full parser
     * @private
     * @param {{prelude: string, body: string}[]} atrules
     * @param {Selector[]} parents
     * @returns {object} statments (only lists with items)
     */
    __nestedStatments(atrules, parents) {
        const Parser = BlocksParser.Parser
        if (!Parser) return {}

        const resolve = body => {
            const { declarations, nested } = this.nested(body)
            const names = parents.map(p => p.name).join(', ')
            const parts = declarations.trim() != ICSS.EMPTY ? [ `${names} { ${declarations} }` ] : []

            nested.forEach(n => {
                if (n.prelude.startsWith(ICSS.AT)) return parts.push(`${n.prelude} { ${resolve(n.body)} }`)
                const children = parents.flatMap(p => ICSS.SPLIT_SAFE(n.prelude, ICSS.COMMA)
                    .map(child => Selector.nest(p, child).name))
                parts.push(`${children.join(', ')} { ${n.body} }`)
            })

            return parts.join(' ')
        }

        const statments = {}
        atrules.forEach(({ prelude, body }) => {
            const sheet = new Parser(`${prelude} { ${resolve(body)} }`)
            Object.keys(sheet.statments)
                .filter(list => sheet.statments[list].length > 0)
                .forEach(list => (statments[list] = statments[list] || []).push(...sheet.statments[list]))
        })

        return statments
    }

    /**
     * get selectors of block
     * @param {string} query 
     * @returns Selector[]
     */
    selectors(query) {
        return ICSS.SPLIT_SAFE(query, ICSS.COMMA)
            .map(s => new Selector(s.trim()))
    }

    /**
     * get rules of block
     * @param {string} rules 
     * @returns Rule[]
     */
    rules(rules) {
        return ICSS.SPLIT_SAFE(rules || ICSS.EMPTY, ICSS.SEMICOLON)
            .filter(r => r.trim() != ICSS.EMPTY)
            .filter(r => !r.includes(ICSS.BRACKET.EMPTY))
            .map(rule => {
                // property is before the first `:` (values can have `:`, ex: `url(http://...)`)
                let [ prop, ...value ] = ICSS.SPLIT_SAFE(rule, ICSS.DOTS)
                return [ prop.trim(), value.join(ICSS.DOTS).trim() ]
            })
            .filter(([ prop, value ]) => prop != ICSS.EMPTY && value != ICSS.EMPTY)
            .map(([ prop, value ]) => new Rule(prop, value))
    }

    /**
     * get variables of blocks
     * @param {array} blocks
     * @param {object} statments
     * @returns VariableRule[]
     */
    variables(blocks, statments) {
        let variables = []
        const variable = (rule, block, statment = null, kind = null) => {
            // nested blocks: the scope is the resolved selector (`&:hover` -> `.card:hover`)
            const scope = block.nested ? block.selectors.map(s => s.name).join(', ') : block.query
            const v = new VariableRule(rule.prop, rule.value, scope, kind)
            // references (non-enumerable: keeps JSON output the same)
            Object.defineProperty(v, 'references', {
                value: { block, rule, statment, usages: [] }, writable: true, configurable: true
            })
            return v
        }

        // blocks and their nested blocks (css nesting)
        const walk = (list, statment = null, kind = null) => list.map(b => {
            b.rules.filter(r => r.prop.startsWith(ICSS.VARIABLE))
                .map(r => variables.push(variable(r, b, statment, kind)))
            if (b.blocks) walk(b.blocks, statment, kind)
        })

        walk(blocks)
        Object.entries(statments).map(([stat, statrules]) => {
            statrules.map(blcks => {
                if (blcks.blocks) walk(blcks.blocks, blcks, stat)
            })
        })

        return variables
    }

    /**
     * get comments block
     * @param {string} cssText
     * @returns CommentBlock[]
     */
    comment(cssText) {
        let comments = [], index = 0, quote = null
        // line counted while reading (no recount from the start for each comment)
        let line = 1, counted = 0
        const lineAt = position => {
            for (; counted < position; counted++) if (cssText[counted] == ICSS.BREAK_LINE) line++
            return line
        }

        while (index < cssText.length) {
            const char = cssText[index]

            // strings can have `/*` inside (ex: `content: "/*"`)
            if (quote) {
                if (char == '\\') index++
                else if (char == quote) quote = null
                index++
                continue
            }
            if (char == '"' || char == "'") { quote = char; index++; continue }
            if (!cssText.startsWith(ICSS.COMMENT.BEGIN, index)) { index++; continue }

            let end = cssText.indexOf(ICSS.COMMENT.END, index + 2)
            if (end < 0) end = cssText.length

            let text = cssText.slice(index + 2, end).replace(/\r/g, ICSS.EMPTY)
            let first = lineAt(index)
            let last = first + text.split(ICSS.BREAK_LINE).length - 1
            let line = first == last ? first : Array.from({ length: last - first + 1 }, (_, i) => first + i)

            comments.push(new CommentBlock(text, line, [index, Math.min(end + 2, cssText.length)]))
            index = end + 2
        }

        return comments
    }

    /**
     * @deprecated not used by the parser since `ICSS.SPLIT_SAFE`
     * (`:` and `;` inside `url(...)` are not split anymore)
     * find and replace keys of data URI's (data URI support)
     * @param {string} rules 
     * @returns {string}
     */
    dataURI(rules) {
        if (rules.includes(ICSS.DATA_URI.KEY)) {
            let uris = rules.split(ICSS.BRACKET.BEGIN)
                .filter(r => r.includes(ICSS.BRACKET.END))
                .map(r => {
                    if (r.startsWith(r)) return r.split(ICSS.BRACKET.END).shift()
                })
            
            uris.map(uri => rules = rules.replace(uri, ICSS.REGEX_REPLACE(uri, ICSS.DATA_URI.KEYS)))
        }
        
        return rules
    }

}


/**
 * parser used to read at-rules inside blocks (set by `CSSParser`, avoids circular imports)
 * @type {class|null}
 */
BlocksParser.Parser = null


export default BlocksParser
