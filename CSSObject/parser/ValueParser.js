import IUnit from "../enums/IUnit.js"
import ValueRule from "../rules/ValueRule.js"
import FunctionRule from "../rules/FunctionRule.js"
import FunctionMapper from "./FunctionMapper.js"


/** written unit -> name in `IUnit` (ex: `px` -> `PIXELS`) */
const UNIT_TYPES = Object.fromEntries(Object.entries(IUnit).map(([type, unit]) => [String(unit).toLowerCase(), type]))

/** number with optional unit (ex: `10px`, `-1.5em`, `.3`, `50%`) */
const NUMBER = /^([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)([a-z%]*)$/i

/** math functions (`-` and `+` with spaces around are operators) */
const MATH_FUNCTIONS = [
    'calc', 'min', 'max', 'clamp', 'round', 'mod', 'rem', 'abs', 'sign',
    'sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'atan2', 'pow', 'sqrt', 'hypot', 'log', 'exp',
]


/**
 * Class ValueParser
 * reads a css value and keeps its items, each one with a type
 *
 *   new ValueParser('10px auto').items
 *   [ ValueRule { type: 'value', value: 10, unit: 'px', metric: 'PIXELS' },
 *     ValueRule { type: 'keyword', value: 'auto' } ]
 *
 * types: value, keyword, string, operator (ValueRule), function, variable (FunctionRule)
 * @class ValueParser
 */
class ValueParser {

    /**
     * Initialize ValueParser
     * @param {string} text css value
     * @param {boolean} isMath inside a math function (`calc`)
     */
    constructor(text, isMath = false) {
        this.text = text
        this.isMath = isMath
        this.position = 0
        this.buffer = ''
        this.items = []
        this.__read()
    }

    /**
     * read the text, char by char
     * @private
     */
    __read() {
        const text = this.text

        while (this.position < text.length) {
            const char = text[this.position]

            // string: "Open Sans", 'x.png'
            if (char == '"' || char == "'") {
                this.__flush()
                let end = this.position + 1
                while (end < text.length && text[end] != char) end += text[end] == '\\' ? 2 : 1
                this.items.push(new ValueRule('string', text.slice(this.position + 1, end)))
                this.position = end + 1
                continue
            }

            // function: the buffer is the name, look for the `)` that closes it
            if (char == '(') {
                let depth = 1, end = this.position + 1
                while (end < text.length && depth > 0) {
                    if (text[end] == '(') depth++
                    if (text[end] == ')') depth--
                    end++
                }
                this.items.push(this.__function(this.buffer, text.slice(this.position + 1, end - 1)))
                this.buffer = ''
                this.position = end
                continue
            }

            // spaces separate the items
            if (/\s/.test(char)) {
                this.__flush()
                this.position++
                continue
            }

            // `,` and `/` always separate (even without spaces: `16px/1.5`), `*` only in math
            if (char == ',' || char == '/' || (this.isMath && char == '*')) {
                this.__flush()
                this.items.push(new ValueRule('operator', char))
                this.position++
                continue
            }

            this.buffer += char
            this.position++
        }

        this.__flush()
    }

    /**
     * item of the buffer (if there is one)
     * @private
     */
    __flush() {
        if (this.buffer != '') this.items.push(this.__item(this.buffer))
        this.buffer = ''
    }

    /**
     * an item without function: number, hexadecimal color, math operator or word
     * @private
     * @param {string} text
     * @returns {ValueRule}
     */
    __item(text) {
        if (this.isMath && (text == '+' || text == '-')) return new ValueRule('operator', text)

        const number = text.match(NUMBER)
        if (number) {
            const unit = number[2]
            const metric = unit == '' ? IUnit.NO_UNIT : (UNIT_TYPES[unit.toLowerCase()] || 'UNKNOWN')
            return new ValueRule('value', Number(number[1]), unit, metric)
        }

        if (/^#[0-9a-f]{3,8}$/i.test(text)) return new ValueRule('value', text, '', 'COLOR')

        return new ValueRule('keyword', text)
    }

    /**
     * function: items inside + fields of `FunctionMapper`; `var()` is a variable (values: the fallback)
     * @private
     * @param {string} name
     * @param {string} inner text inside the parentheses
     * @returns {FunctionRule}
     */
    __function(name, inner) {
        const value = `${name}(${inner})`

        const lower = name.toLowerCase()

        if (lower == 'var') {
            const [ variable, ...fallback ] = ValueParser.splitOutsideParentheses(inner, ',')
            const values = fallback.length > 0 ? new ValueParser(fallback.join(',').trim()).items : []
            return new FunctionRule(variable.trim(), value, values, null, 'variable')
        }

        if (lower == 'url') {
            return new FunctionRule(name, value, [ new ValueRule('string', inner.trim().replace(/^['"]|['"]$/g, '')) ])
        }

        // parentheses without name inside math (`calc((1px + 2px) * 3)`) are also math
        const items = new ValueParser(inner, MATH_FUNCTIONS.includes(lower) || (name == '' && this.isMath)).items
        return new FunctionRule(name, value, items, FunctionMapper.map(name, items))
    }

    /**
     * split the text by the separator, but not inside parentheses
     * @param {string} text
     * @param {string} separator
     * @returns {string[]}
     */
    static splitOutsideParentheses(text, separator) {
        const parts = []
        let depth = 0, start = 0

        for (let index = 0; index < text.length; index++) {
            if (text[index] == '(') depth++
            if (text[index] == ')') depth--
            if (text[index] == separator && depth == 0) {
                parts.push(text.slice(start, index))
                start = index + 1
            }
        }

        return [ ...parts, text.slice(start) ]
    }

}


export default ValueParser
