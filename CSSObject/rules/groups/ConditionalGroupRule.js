import Rule from "../Rule.js"
import GroupRule from "./GroupRule.js"


/**
 * Base-class ConditionalGroupRule
 * groups applied only when a condition is true
 * (ex: `@supports (display: grid) { ... }`, `@container (min-width: 400px) { ... }`)
 * @class ConditionalGroupRule
 */
class ConditionalGroupRule extends GroupRule {

    /**
     * read the condition of the group
     * @param {string} prelude
     */
    header(prelude) {
        this.condition = prelude
        this.conditions = this.features(prelude)
    }

    /**
     * features of a condition (`(min-width: 400px) and (width > 300px)`)
     * range features become min/max rules (`(width > 300px)` -> `min-width: 300px`)
     * @param {string} condition
     * @returns {Rule[]}
     */
    features(condition) {
        return (condition.match(/\([^()]*\)/g) || [])
            .flatMap(feature => this.feature(feature.slice(1, -1)))
    }

    /**
     * rules of one feature (text inside brackets)
     *   `min-width: 400px`         -> [Rule(min-width, 400px)]
     *   `width > 300px`            -> [Rule(min-width, 300px)]
     *   `400px <= width <= 700px`  -> [Rule(min-width, 400px), Rule(max-width, 700px)]
     * @param {string} feature
     * @returns {Rule[]}
     */
    feature(feature) {
        const text = feature.trim()
        const operator = /\s*(<=|>=|<|>|=)\s*/
        if (!operator.test(text)) {
            if (!text.includes(':')) return []
            const [ prop, ...value ] = text.split(':')
            return [ new Rule(prop.trim(), value.join(':').trim()) ]
        }

        const parts = text.split(operator).map(p => p.trim())
        const isName = p => /^[a-zA-Z-]+$/.test(p)
        const min = op => op.startsWith('>') ? 'max' : op.startsWith('<') ? 'min' : null
        const max = op => op.startsWith('<') ? 'max' : op.startsWith('>') ? 'min' : null

        // `name op value`
        if (parts.length == 3 && isName(parts[0])) {
            const [ name, op, value ] = parts
            const prefix = op == '=' ? null : max(op) == 'max' ? 'max' : 'min'
            return [ new Rule(prefix ? `${prefix}-${name}` : name, value) ]
        }
        // `value op name`
        if (parts.length == 3) {
            const [ value, op, name ] = parts
            const prefix = op == '=' ? null : min(op)
            return [ new Rule(prefix ? `${prefix}-${name}` : name, value) ]
        }
        // `value op name op value`
        if (parts.length == 5) {
            const [ first, op1, name, op2, last ] = parts
            return [
                new Rule(`${min(op1)}-${name}`, first),
                new Rule(`${max(op2)}-${name}`, last),
            ]
        }
        return []
    }

}


export default ConditionalGroupRule
