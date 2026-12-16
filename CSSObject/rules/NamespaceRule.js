import StatementRule from "./groups/StatementRule.js"


/**
 * Class NamespaceRule
 * namespace of selectors
 * `@namespace svg url(http://www.w3.org/2000/svg);`
 * @see https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@namespace
 * @class NamespaceRule
 */
class NamespaceRule extends StatementRule {

    /**
     * read prefix and url
     * @param {string} prelude
     */
    header(prelude) {
        const parts = prelude.split(/\s+/)
        const url = parts.pop()
        this.prefix = parts.length > 0 ? parts.join(' ') : null
        this.url = url.replace(/^url\(|\)$/g, '').replace(/^["']|["']$/g, '')
    }

}


export default NamespaceRule
