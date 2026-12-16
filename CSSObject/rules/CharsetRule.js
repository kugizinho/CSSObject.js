import StatmentRule from "./groups/StatmentRule.js"


/**
 * Class CharsetRule
 * @class CharsetRule
 */
class CharsetRule extends StatmentRule {

    /**
     * Initialize CharsetRule
     * @param {string} charset
     */
    constructor(charset) {
        super()
        this.type = charset
    }

}


export default CharsetRule