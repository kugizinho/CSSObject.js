import ParserBlock from "../../parser/ParserBlock.js"
import BlocksParser from "../../parser/BlocksParser.js"


/**
 * Base-class StatmentRule
 * at-rules that end with `;` (ex: `@namespace svg url(...);`)
 * @class StatmentRule
 */
class StatmentRule extends BlocksParser(ParserBlock) {

    /**
     * Initialize StatmentRule
     * @param {string|null} prelude text between `@name` and `;`
     */
    constructor(prelude = null) {
        super()

        if (prelude != null) this.header(prelude.trim())
        return this
    }

    /**
     * read the statment prelude (override it in the statment class)
     * @param {string} prelude
     */
    header(prelude) {
        this.prelude = prelude
    }

}


export default StatmentRule
