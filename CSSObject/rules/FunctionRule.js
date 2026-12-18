/**
 * Class FunctionRule
 * a function in a value (`rgb(255 0 0 / 50%)`, `translate(10px)`, `var(--a, red)`)
 *
 *   value:  the function as written (`rgb(255 0 0 / 50%)`)
 *   values: the parts with names (see `IFunctionMapper`)
 *           `rgb(255 0 0 / 50%)` -> { r, g, b, alpha }
 *           `calc(100% - 10px)`  -> { expression: [ValueRule...] }
 *           `var(--a, red)`      -> { fallback: [ValueRule] }   (type: 'variable', name: '--a')
 *           unknown function     -> { arguments: [ValueRule...] }
 *
 * @class FunctionRule
 */
class FunctionRule {

    /**
     * Initialize FunctionRule
     * @param {string} name function name (`rgb`), or variable name for `var()` (`--a`)
     * @param {string} value function as written
     * @param {object} values parts with names
     * @param {string} type `function` or `variable`
     */
    constructor(name, value, values, type = 'function') {
        this.type = type
        this.name = name
        this.value = value
        this.values = values
    }

}


export default FunctionRule
