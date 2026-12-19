/**
 * Class FunctionRule
 * a function in a value (`rgb(255 0 0 / 50%)`, `translate(10px)`, `var(--a, red)`)
 * same format of `Rule`:
 *
 *   value:  the function as written (`rgb(255 0 0 / 50%)`)
 *   values: items inside the function, as written, each one with a type
 *           `rgb(255 0 0 / 50%)` -> [ 255, 0, 0, operator '/', 50% ]
 *   fields: parts with names, only for the functions in `IFunctionMapper`
 *           `rgb(255 0 0 / 50%)` -> { r, g, b, alpha }
 *
 *   `var(--a, red)` -> { type: 'variable', name: '--a', values: [ red ] }   (values: the fallback)
 *   `url(a.png)`    -> { type: 'function', name: 'url', values: [ string 'a.png' ] }
 *   `calc(...)` and unknown functions -> only `values`
 *
 * @class FunctionRule
 */
class FunctionRule {

    /**
     * Initialize FunctionRule
     * @param {string} name function name (`rgb`), or variable name for `var()` (`--a`)
     * @param {string} value function as written
     * @param {object[]} values items inside the function
     * @param {object|null} fields parts with names (`IFunctionMapper`)
     * @param {string} type `function` or `variable`
     */
    constructor(name, value, values, fields = null, type = 'function') {
        this.type = type
        this.name = name
        this.value = value
        this.values = values
        if (fields) this.fields = fields
    }

}


export default FunctionRule
