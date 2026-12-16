import StatmentRule from "./groups/StatmentRule.js"


/**
 * Class CustomMediaRule
 * alias to a media query (experimental)
 * `@custom-media --narrow (max-width: 30em);`
 * @see https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@custom-media
 * @class CustomMediaRule
 */
class CustomMediaRule extends StatmentRule {

    /**
     * read name and query
     * @param {string} prelude
     */
    header(prelude) {
        const [ name, ...query ] = prelude.split(/\s+/)
        this.name = name
        this.query = query.join(' ')
    }

}


export default CustomMediaRule
