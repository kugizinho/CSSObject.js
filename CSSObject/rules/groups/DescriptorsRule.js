/**
 * Base-class DescriptorsRule
 * at-rules with descriptors inside (ex: `@property --x { syntax: "<length>"; }`)
 * nested at-rules (ex: `@top-center` inside `@page`) are in `atrules`
 * the parser reads the body and gives the rules and nested at-rules
 * @class DescriptorsRule
 */
class DescriptorsRule {

    /**
     * Initialize DescriptorsRule
     * @param {string|null} prelude text between `@name` and `{`
     * @param {{rules: Rule[], atrules: object[]}} content body read by the parser
     */
    constructor(prelude = null, { rules = [], atrules = [] } = {}) {
        this.rules = rules
        if (atrules.length > 0) this.atrules = atrules
        this.header((prelude || '').trim())
    }

    /**
     * read the prelude (override it in the at-rule class)
     * @param {string} prelude
     */
    header(prelude) {
        if (prelude != '') this.name = prelude
    }

    /**
     * get a descriptor value
     * @param {string} name descriptor name
     * @returns {*}
     */
    descriptor(name) {
        const rule = this.rules.find(r => r.prop == name)
        return rule ? rule.value : null
    }

}


export default DescriptorsRule
