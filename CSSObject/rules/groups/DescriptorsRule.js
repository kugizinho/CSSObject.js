import ICSS from "../../enums/ICSS.js"
import ParserBlock from "../../parser/ParserBlock.js"
import BlocksParser from "../../parser/BlocksParser.js"


/**
 * Base-class DescriptorsRule
 * at-rules with descriptors inside (ex: `@property --x { syntax: "<length>"; }`)
 * nested at-rules (ex: `@top-center` inside `@page`) are in `atrules`
 * @class DescriptorsRule
 */
class DescriptorsRule extends BlocksParser(ParserBlock) {

    /**
     * Initialize DescriptorsRule
     * @param {string|null} prelude text between `@name` and `{`
     * @param {string|null} body text inside `{ }`
     */
    constructor(prelude = null, body = null) {
        super()

        if (prelude == null && body == null) return this
        this.descriptors(body || ICSS.EMPTY)
        this.header((prelude || ICSS.EMPTY).trim())
        return this
    }

    /**
     * read the prelude (override it in the at-rule class)
     * @param {string} prelude
     */
    header(prelude) {
        if (prelude != ICSS.EMPTY) this.name = prelude
    }

    /**
     * read descriptors and nested at-rules
     * @param {string} body
     */
    descriptors(body) {
        const { declarations, atrules } = DescriptorsRule.split(body)
        this.rules = declarations.trim() == ICSS.EMPTY ? [] : this.rules(declarations)
        if (atrules.length > 0)
            this.atrules = atrules.map(({ name, prelude, body }) => {
                const rule = new DescriptorsRule(prelude, body)
                return Object.assign({ type: name }, rule)
            })
    }

    /**
     * get a descriptor value
     * @param {string} name descriptor name
     * @returns {*}
     */
    descriptor(name) {
        const rule = (Array.isArray(this.rules) ? this.rules : []).find(r => r.prop == name)
        return rule ? rule.value : null
    }

    /**
     * split declarations and nested at-rules of a body
     * @param {string} body
     * @returns {{declarations: string, atrules: object[]}}
     */
    static split(body) {
        let declarations = ICSS.EMPTY, atrules = [], i = 0

        while (i < body.length) {
            if (body[i] == ICSS.AT) {
                const open = body.indexOf(ICSS.BLOCK.BEGIN, i)
                const semicolon = body.indexOf(ICSS.SEMICOLON, i)
                if (open > 0 && (semicolon < 0 || open < semicolon)) {
                    let depth = 0, end = open
                    for (; end < body.length; end++) {
                        if (body[end] == ICSS.BLOCK.BEGIN) depth++
                        if (body[end] == ICSS.BLOCK.END && --depth == 0) break
                    }
                    const head = body.slice(i + 1, open).trim()
                    const name = head.split(/\s/).shift()
                    atrules.push({ name, prelude: head.slice(name.length).trim(), body: body.slice(open + 1, end) })
                    i = end + 1
                    continue
                }
            }
            declarations += body[i++]
        }

        return { declarations, atrules }
    }

}


export default DescriptorsRule
