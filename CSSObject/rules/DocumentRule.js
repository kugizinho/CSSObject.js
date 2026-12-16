import ConditionalGroupRule from "./groups/ConditionalGroupRule.js"


/**
 * Class DocumentRule
 * applies blocks by the page url (deprecated)
 * `@document url-prefix(http://a.com) { ... }`
 * @see https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@document
 * @class DocumentRule
 */
class DocumentRule extends ConditionalGroupRule {

    /**
     * read url functions (`url()`, `url-prefix()`, `domain()`, `media-document()`, `regexp()`)
     * @param {string} prelude
     */
    header(prelude) {
        this.condition = prelude
        this.conditions = (prelude.match(/[a-z-]+\([^)]*\)/g) || []).map(fn => {
            const [ type, value ] = fn.split(/\((.*)\)/)
            return { type, value: value.replace(/^["']|["']$/g, '') }
        })
    }

}


export default DocumentRule
