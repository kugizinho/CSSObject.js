/**
 * Class QueryRule
 * one query of a media query (`only screen and (min-width: 600px)`)
 * @class QueryRule
 */
class QueryRule {

    /**
     * Initialize QueryRule
     * @param {{rules: Rule[], types: string[], only: boolean, not: boolean, deprecated?: boolean}} query
     */
    constructor({ rules, types, only, not, deprecated = false }) {
        this.rules = rules
        this.types = types
        this.only = only
        this.not = not
        if (deprecated) this.deprecated = true
    }

}


export default QueryRule
