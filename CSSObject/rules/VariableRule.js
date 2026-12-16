/**
 * Class VariableRule
 * a css variable declaration (`--name: value`)
 * @class VariableRule
 */
class VariableRule {

    /**
     * Initialize VariableRule
     * @param {string} name variable name (`--name`)
     * @param {*} value value of the rule
     * @param {string} scope selector of the block where it is declared
     * @param {string|null} statement list of the statement where it is declared (ex: `medias`)
     */
    constructor(name, value, scope, statement = null) {
        this.name = name
        this.value = value
        this.scope = scope
        if (statement) this.statement = statement
    }

}


export default VariableRule
