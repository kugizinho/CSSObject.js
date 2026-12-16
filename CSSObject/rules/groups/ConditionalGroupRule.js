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
     * features of a condition (`(min-width: 400px) and (display: grid)`)
     * @param {string} condition
     * @returns {Rule[]}
     */
    features(condition) {
        return (condition.match(/\(\s*[a-zA-Z-]+\s*:[^()]*\)/g) || [])
            .map(feature => {
                const [ prop, ...value ] = feature.slice(1, -1).split(':')
                return new Rule(prop.trim(), value.join(':').trim())
            })
    }

}


export default ConditionalGroupRule
