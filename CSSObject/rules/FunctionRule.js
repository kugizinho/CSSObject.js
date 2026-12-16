/**
 * Class FunctionRule
 * a function in a value (`calc(1px + 2px)`, `var(--a, red)`, `url(a.png)`)
 *   value: one argument -> the argument, many -> array (string or FunctionRule)
 * @class FunctionRule
 */
class FunctionRule {

    /**
     * Initialize FunctionRule
     * @param {string} name function name
     * @param {string|Array} value argument(s), already read by `Rule`
     */
    constructor(name, value) {
        this.name = name
        if (!Array.isArray(value)) { this.value = value; return }
        if (value.length < 2) { this.value = value[0]; return }

        // nested functions (ex: `var(--a, calc(1px + 2px))`)
        this.value = value.map(val => {
            if (typeof val != 'string' || !val.includes('(')) return val
            const [ name, values ] = val.split('(').map(v => v.trim())
            return new FunctionRule(name, values)
        })
    }

}


export default FunctionRule
