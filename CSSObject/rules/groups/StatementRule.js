/**
 * Base-class StatementRule
 * at-rules that end with `;` (ex: `@namespace svg url(...);`)
 * @class StatementRule
 */
class StatementRule {

    /**
     * Initialize StatementRule
     * @param {string|null} prelude text between `@name` and `;`
     */
    constructor(prelude = null) {
        if (prelude != null) this.header(prelude.trim())
    }

    /**
     * read the statement prelude (override it in the statement class)
     * @param {string} prelude
     */
    header(prelude) {
        this.prelude = prelude
    }

}


export default StatementRule
