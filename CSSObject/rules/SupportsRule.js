import { brackets } from "../utils/Text.js"
import ConditionalGroupRule from "./groups/ConditionalGroupRule.js"


/**
 * Class SupportsRule
 * applies blocks if the browser supports a feature
 * `@supports (display: grid) and (not (display: inline-grid)) { ... }`
 * @see https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@supports
 * @class SupportsRule
 */
class SupportsRule extends ConditionalGroupRule {

    /**
     * read the condition (features, `selector()` and `font-tech()` functions)
     * @param {string} prelude
     */
    header(prelude) {
        super.header(prelude)
        this.not = /^not\s/.test(prelude)
        const selectors = prelude.split('selector(').slice(1)
            .map(s => brackets(`(${s}`)[0])
        if (selectors.length > 0) this.selectors = selectors
    }

}


export default SupportsRule
