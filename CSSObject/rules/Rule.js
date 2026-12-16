import ICSS from "../enums/ICSS.js"
import IUnit from "../enums/IUnit.js"
import FunctionRule from "./FunctionRule.js"


/**
 * Rule Class
 * CSS rule object
 */
class Rule {

    /**
     * Rule Constructor
     * @param {string} prop property name
     * @param {string} value rule values
     * @return {Rule} object
     */
    constructor(property, value) {
        this.rule = [ property, value ]

        return this
    }

    /**
     * set rule properties
     * @param {string[]} value
     */
    set rule(value) {
        let [ prop, val ] = value
        this.property = prop
        val = this.important(String(val == null ? ICSS.EMPTY : val).trim())
        this.setUnit(val)
        this.value = this.__values(val)
    }

    /**
     * alias to get property of rule
     * @property property
     * @return string property
     */
    get prop() {
        return this.property
    }

    /**
     * alias to set property og rule
     * @property property
     * @param {string} property
     */
    set prop(property) {
        this.property = property
    }

    /**
     * get values of rule property
     *   `red`                   -> 'red'
     *   `Arial, sans-serif`     -> ['Arial', 'sans-serif']
     *   `scale(1.1)`            -> [FunctionRule]
     *   `calc(1px + 2px) 0`     -> [FunctionRule, '0']
     *   `a 1s, b url(x.png)`    -> ['a 1s', ['b', FunctionRule]]
     * @param {string} values
     * @returns {string|Array|FunctionRule}
     */
    __values(values) {
        const items = ICSS.SPLIT_SAFE(values, ICSS.COMMA).map(v => v.trim()).filter(v => v != ICSS.EMPTY)
        if (!this.__hasFunction(values))
            return items.length > 1 ? items : (items[0] || ICSS.EMPTY)

        if (items.length > 1) return items.map(item => this.value(item))
        return this.__tokens(values).map(token => this.__token(token))
    }

    /**
     * get value and details of rule (one item of a comma list)
     * @param {string} values
     * @returns {string|Array|FunctionRule}
     */
    value(values) {
        if (!this.__hasFunction(values)) return values
        const tokens = this.__tokens(values)
        return tokens.length > 1 ? tokens.map(t => this.__token(t)) : this.__token(tokens[0])
    }

    /**
     * value has a function (brackets outside strings)
     * @private
     */
    __hasFunction(value) {
        return value.replace(/"(\\.|[^"\\])*"|'(\\.|[^'\\])*'/g, ICSS.EMPTY).includes(ICSS.BRACKET.BEGIN)
    }

    /**
     * split a value by spaces (not inside quotes or brackets)
     * @private
     */
    __tokens(value) {
        return ICSS.SPLIT_SAFE(value, ' ').map(t => t.trim()).filter(t => t != ICSS.EMPTY)
    }

    /**
     * read a token: function (`name(args)`) or text
     * @private
     */
    __token(token) {
        const fn = token.match(/^([a-zA-Z_-][\w-]*)?\(([\s\S]*)\)$/)
        if (!fn) return token

        const [ , name = ICSS.EMPTY, args ] = fn
        // url() has one raw argument (it can have spaces, `:`, `;`, `,`)
        if (name.toLowerCase() == 'url') return new FunctionRule(name, args.trim())

        const byComma = ICSS.SPLIT_SAFE(args, ICSS.COMMA)
        const parts = (byComma.length > 1 ? byComma : this.__tokens(args))
            .map(p => p.trim()).filter(p => p != ICSS.EMPTY)
            .map(p => byComma.length > 1 ? this.value(p) : this.__token(p))

        return new FunctionRule(name, parts.length > 1 ? parts : (parts[0] == null ? ICSS.EMPTY : parts[0]))
    }

    /**
     * trait unit value: `10px` -> { value: 10, unit: 'PIXELS' }
     * a comma list has the values of each item (`values: [[...], [...]]`)
     * @param {string} values
     * @property values
     * @returns {string}
     */
    setUnit(values) {
        const unit = token => {
            const fn = token.match(/^([a-zA-Z_-][\w-]*)\(/)
            if (fn) return { value: fn[1], unit: IUnit.NO_UNIT }

            const number = token.match(/^([-+]?(\d*\.)?\d+(e[-+]?\d+)?)([a-zA-Z%]*)$/i)
            if (!number) return { value: token, unit: IUnit.NO_UNIT }
            return { value: parseFloat(number[1]), unit: this.unity(token) }
        }

        const items = ICSS.SPLIT_SAFE(values, ICSS.COMMA).map(v => v.trim()).filter(v => v != ICSS.EMPTY)
        this.values = items.length > 1
            ? items.map(item => this.__tokens(item).map(unit))
            : this.__tokens(values).map(unit)

        return values
    }

    /**
     * has important declaration
     * @param {string} value
     * @property isImportant
     * @returns string
     */
    important(value) {
        const important = /\s*!\s*important\s*$/i
        this.isImportant = important.test(value)

        return this.isImportant ? value.replace(important, ICSS.EMPTY).trim() : value
    }

    /**
     * set property unit
     * @property unit
     * @param {string} value
     */
     unity(value) {
        let u = value.replace(/^[-+]?(\d*\.)?\d+(e[-+]?\d+)?/i, ''),
            unity = IUnit.NO_UNIT;
        Object.entries(IUnit).map(([name, unit]) => {
            if (unit == u || unit.toLowerCase() == u.toLowerCase()) unity = name
        })

        return unity
    }
}


export default Rule