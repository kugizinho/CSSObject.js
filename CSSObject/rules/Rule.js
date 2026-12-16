import IUnit from "../enums/IUnit.js"
import FunctionRule from "./FunctionRule.js"
import { splitSafe } from "../utils/Text.js"


/**
 * Class Rule
 * a declaration (`property: value`)
 *
 *   value:  `red`                   -> 'red'
 *           `Arial, sans-serif`     -> ['Arial', 'sans-serif']
 *           `scale(1.1)`            -> [FunctionRule]
 *           `calc(1px + 2px) 0`     -> [FunctionRule, '0']
 *           `a 1s, b url(x.png)`    -> ['a 1s', ['b', FunctionRule]]
 *   values: `10px`                  -> [{ value: 10, unit: 'PIXELS' }]
 *           comma list              -> [[...], [...]] (values of each item)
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
        this.values = this.__units(text)
        this.value = this.__values(text)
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
     * value of the rule (see class comment)
     * @private
     * @param {string} values
     * @returns {string|Array|FunctionRule}
     */
    __values(values) {
        const items = splitSafe(values, ',').map(v => v.trim()).filter(v => v != '')
        if (!this.__hasFunction(values))
            return items.length > 1 ? items : (items[0] || '')

        if (items.length > 1) return items.map(item => this.__value(item))
        return this.__tokens(values).map(token => this.__token(token))
    }

    /**
     * value of one item of a comma list
     * @private
     * @param {string} values
     * @returns {string|Array|FunctionRule}
     */
    __value(values) {
        if (!this.__hasFunction(values)) return values
        const tokens = this.__tokens(values)
        return tokens.length > 1 ? tokens.map(t => this.__token(t)) : this.__token(tokens[0])
    }

    /**
     * value has a function (brackets outside strings)
     * @private
     */
    __hasFunction(value) {
        return value.replace(/"(\\.|[^"\\])*"|'(\\.|[^'\\])*'/g, '').includes('(')
    }

    /**
     * split a value by spaces (not inside quotes or brackets)
     * @private
     */
    __tokens(value) {
        return splitSafe(value, ' ').map(t => t.trim()).filter(t => t != '')
    }

    /**
     * read a token: function (`name(args)`) or text
     * @private
     */
    __token(token) {
        const fn = token.match(/^([a-zA-Z_-][\w-]*)?\(([\s\S]*)\)$/)
        if (!fn) return token

        const [ , name = '', args ] = fn
        // url() has one raw argument (it can have spaces, `:`, `;`, `,`)
        if (name.toLowerCase() == 'url') return new FunctionRule(name, args.trim())

        const byComma = splitSafe(args, ',')
        const parts = (byComma.length > 1 ? byComma : this.__tokens(args))
            .map(p => p.trim()).filter(p => p != '')
            .map(p => byComma.length > 1 ? this.__value(p) : this.__token(p))

        return new FunctionRule(name, parts.length > 1 ? parts : (parts[0] == null ? '' : parts[0]))
    }

    /**
     * values with units: `10px` -> { value: 10, unit: 'PIXELS' }
     * a comma list has the values of each item (`values: [[...], [...]]`)
     * @private
     * @param {string} values
     * @returns {object[]|object[][]}
     */
    __units(values) {
        const unit = token => {
            const fn = token.match(/^([a-zA-Z_-][\w-]*)\(/)
            if (fn) return { value: fn[1], unit: IUnit.NO_UNIT }

            const number = token.match(/^([-+]?(\d*\.)?\d+(e[-+]?\d+)?)([a-zA-Z%]*)$/i)
            if (!number) return { value: token, unit: IUnit.NO_UNIT }
            return { value: parseFloat(number[1]), unit: this.__unit(token) }
        }

        const items = splitSafe(values, ',').map(v => v.trim()).filter(v => v != '')
        return items.length > 1
            ? items.map(item => this.__tokens(item).map(unit))
            : this.__tokens(values).map(unit)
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

    /**
     * unit name of a value (`10px` -> 'PIXELS')
     * @private
     * @param {string} value
     * @returns {string}
     */
    __unit(value) {
        const u = value.replace(/^[-+]?(\d*\.)?\d+(e[-+]?\d+)?/i, '')
        let unity = IUnit.NO_UNIT
        Object.entries(IUnit).forEach(([name, unit]) => {
            if (unit == u || unit.toLowerCase() == u.toLowerCase()) unity = name
        })

        return unity
    }
}


export default Rule
