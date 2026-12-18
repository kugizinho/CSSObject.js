import ValueParser from "../parser/ValueParser.js"
import PropertyMapper from "../parser/PropertyMapper.js"


/**
 * Class Rule
 * a declaration (`property: value`)
 *
 *   value:  the value as written, without `!important` (always a string)
 *   values: items of the value, each one with a type (`ValueRule` or `FunctionRule`)
 *           `10px auto` -> [ { type: 'value', value: 10, unit: 'px', unitType: 'PIXELS' },
 *                            { type: 'keyword', value: 'auto' } ]
 *   mapped: parts with names of the value (only for the properties in `IValueMapper`)
 *           `margin: 10px auto` -> { top, right, bottom, left }
 *
 * @class Rule
 */
class Rule {

    /**
     * Initialize Rule
     * @param {string} property
     * @param {string} value
     */
    constructor(property, value) {
        this.property = property

        const text = this.__important(String(value == null ? '' : value).trim())
        this.value = text
        this.values = new ValueParser(text).items

        const mapped = PropertyMapper.map(property, this.values)
        if (mapped) this.mapped = mapped
    }

    /**
     * alias to get property of rule
     * @returns {string}
     */
    get prop() {
        return this.property
    }

    /**
     * alias to set property of rule
     * @param {string} property
     */
    set prop(property) {
        this.property = property
    }

    /**
     * `!important` only at the end of the value
     * @private
     * @param {string} value
     * @returns {string} value without `!important`
     */
    __important(value) {
        const important = /\s*!\s*important\s*$/i
        this.isImportant = important.test(value)

        return this.isImportant ? value.replace(important, '').trim() : value
    }
}


export default Rule
