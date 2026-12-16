import { brackets } from "../utils/Text.js"
import GroupRule from "./groups/GroupRule.js"


/**
 * Class ScopeRule
 * styles limited to a part of the page
 * `@scope (.card) to (.content) { ... }`
 * @see https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@scope
 * @class ScopeRule
 */
class ScopeRule extends GroupRule {

    /**
     * read scope root and limit
     * @param {string} prelude
     */
    header(prelude) {
        const items = brackets(prelude)
        const onlyLimit = prelude.startsWith('to')
        this.root = onlyLimit ? null : (items[0] || null)
        this.limit = onlyLimit ? (items[0] || null) : (/\)\s*to\s*\(/.test(prelude) ? items[1] || null : null)
    }

}


export default ScopeRule
