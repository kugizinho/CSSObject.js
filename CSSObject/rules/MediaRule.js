import Rule from "./Rule.js"
import IMedia from "../enums/IMedia.js"
import QueryRule from "./QueryRule.js"
import ConditionalGroupRule from "./groups/ConditionalGroupRule.js"
import Text from "../utils/Text.js"


/** media types that browsers still use (the others are deprecated) */
const CURRENT_TYPES = ['all', 'print', 'screen']


/**
 * Class MediaRule
 * `@media screen and (min-width: 600px) { ... }`
 * @see https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media
 * @class MediaRule
 */
class MediaRule extends ConditionalGroupRule {

    /**
     * read the media query
     *   `,` and `or` separate queries, `and` separates parts of a query
     * @param {string} prelude
     */
    header(prelude) {
        this.query = prelude
        this.queries = Text.splitSafe(prelude, ',')
            .flatMap(query => Text.splitSafe(query, /^\s+or\s+/))
            .map(query => this.__query(query))
    }

    /**
     * read one query (`only screen and (min-width: 600px)`)
     * @private
     * @param {string} query
     * @returns {QueryRule}
     */
    __query(query) {
        const mediaQuery = { rules: [], types: [], only: false, not: false }

        Text.splitSafe(query, /^\s+and\s+/)
            .map(part => part.trim()).filter(part => part != '')
            .forEach(part => {
                IMedia.ONLY_OR_NOT.forEach(operator => {
                    if (part.startsWith(operator + ' ')) {
                        part = part.replace(operator, '').trim()
                        mediaQuery[operator] = true
                    }
                })

                // feature: `(min-width: 400px)`, range `(width > 400px)`,
                // boolean `(hover)` or custom media `(--narrow)`
                if (part.startsWith('(')) {
                    const feature = part.replace(/^\(|\)$/g, '').trim()
                    if (/^-{0,2}[a-zA-Z][\w-]*$/.test(feature)) {
                        const rule = new Rule(feature, '')
                        rule.value = null
                        mediaQuery.rules.push(rule)
                    }
                    else mediaQuery.rules.push(...this.feature(feature))
                    return
                }

                // media type: deprecated types (`speech`, `tv`...) are kept and marked
                mediaQuery.types.push(part)
                if (!CURRENT_TYPES.includes(part)) mediaQuery.deprecated = true
            })

        return new QueryRule(mediaQuery)
    }

}


export default MediaRule
