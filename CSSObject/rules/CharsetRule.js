import StatementRule from "./groups/StatementRule.js"


/**
 * Class CharsetRule
 * `@charset "UTF-8";`
 * @see https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@charset
 * @class CharsetRule
 */
class CharsetRule extends StatementRule {

    /**
     * read the charset (without quotes)
     * @param {string} prelude
     */
    header(prelude) {
        this.type = prelude.replaceAll('"', '')
    }

}


export default CharsetRule
