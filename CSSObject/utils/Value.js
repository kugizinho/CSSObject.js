import ValueRule from "../rules/ValueRule.js"


/** color functions */
const COLOR_FUNCTIONS = ['rgb', 'rgba', 'hsl', 'hsla', 'hwb', 'lab', 'lch', 'oklab', 'oklch', 'color']

/** keywords of gradients that are not colors */
const NOT_COLORS = ['to', 'at', 'from', 'in', 'circle', 'ellipse', 'closest-side', 'closest-corner', 'farthest-side', 'farthest-corner']

/** how many values written -> which value goes to each part (css rule of 1 to 4 values) */
const ORDER = {
    4: { 1: [0, 0, 0, 0], 2: [0, 1, 0, 1], 3: [0, 1, 2, 1], 4: [0, 1, 2, 3] },
    2: { 1: [0, 0], 2: [0, 1] },
}

/** angle units (`IUnit` names) */
const ANGLES = ['DEGREES', 'TURNS', 'RADIANS', 'GRADIANS']


/**
 * Class Value
 * utilities for the items of a value (used by `PropertyMapper` and `FunctionMapper`)
 * @class Value
 */
class Value {

    /**
     * split the items at each operator (`/` or `,`) -> list of groups
     *   [10px, /, 20px] -> [[10px], [20px]]
     * @param {object[]} items
     * @param {string} operator
     * @returns {object[][]}
     */
    static split(items, operator) {
        return items.reduce((groups, item) => {
            if (item.type == 'operator' && item.value == operator) groups.push([])
            else groups[groups.length - 1].push(item)
            return groups
        }, [[]])
    }

    /**
     * items without commas (in `translate(10px, 20px)` comma and space are the same)
     * @param {object[]} items
     * @returns {object[]}
     */
    static withoutCommas(items) {
        return items.filter(item => !(item.type == 'operator' && item.value == ','))
    }

    /**
     * one part: no item -> null, one item -> the item, many -> the list
     * @param {object[]|null} items
     * @returns {object|object[]|null}
     */
    static part(items) {
        if (!items || items.length == 0) return null
        return items.length == 1 ? items[0] : items
    }

    /**
     * spread 1 to 4 (or 1 to 2) values in the parts (css rule of `margin`, `border-radius`...)
     *   [10px, 20px] in [top, right, bottom, left] -> { top: 10px, right: 20px, bottom: 10px, left: 20px }
     * @param {object[]} items
     * @param {string[]} parts 4 or 2 names
     * @returns {object|null} null if the number of items is invalid
     */
    static spread(items, parts) {
        const order = ORDER[parts.length]?.[items.length]
        if (!order) return null
        return Object.fromEntries(parts.map((part, index) => [ part, items[order[index]] ]))
    }

    /**
     * default number of css (when the part is not written)
     * @param {number} value
     * @param {string} unit
     * @param {string} metric
     * @returns {ValueRule}
     */
    static number(value, unit = '', metric = 'NO_UNIT') {
        return new ValueRule('value', value, unit, metric)
    }

    /**
     * default keyword of css (when the part is not written)
     * @param {string} value
     * @returns {ValueRule}
     */
    static keyword(value) {
        return new ValueRule('keyword', value)
    }

    /**
     * test: keyword in the list
     * @param {...string} words
     * @returns {function}
     */
    static isKeyword(...words) {
        return item => item.type == 'keyword' && words.includes(item.value)
    }

    /**
     * test: function in the list
     * @param {...string} names
     * @returns {function}
     */
    static isFunction(...names) {
        return item => item.type == 'function' && names.includes(item.name)
    }

    /** test: length (`10px`, `1rem`, `0`) */
    static isLength(item) {
        return item.type == 'value' && item.metric != 'COLOR' && (item.unit != '' || item.value === 0)
    }

    /** test: time (`1s`, `200ms`) */
    static isTime(item) {
        return item.type == 'value' && (item.unit == 's' || item.unit == 'ms')
    }

    /** test: number without unit (`1.5`) */
    static isNumber(item) {
        return item.type == 'value' && item.unit == '' && item.metric != 'COLOR'
    }

    /** test: angle (`45deg`, `0.5turn`) */
    static isAngle(item) {
        return item.type == 'value' && ANGLES.includes(item.metric)
    }

    /** test: color (hexadecimal, color function, variable or a word like `red`) */
    static isColor(item) {
        return (item.type == 'value' && item.metric == 'COLOR')
            || Value.isFunction(...COLOR_FUNCTIONS)(item)
            || item.type == 'variable'
            || (item.type == 'keyword' && !NOT_COLORS.includes(item.value))
    }

    /**
     * give each item to the first free part that accepts its type (any order)
     *   border: dashed red 1px -> style: dashed, color: red, width: 1px
     * @param {object[]} items
     * @param {[string, function][]} parts [part name, test]
     * @returns {{ found: object, rest: object[] }}
     */
    static claim(items, parts) {
        const found = {}, rest = []
        items.forEach(item => {
            const part = parts.find(([ name, test ]) => !(name in found) && test(item))
            if (part) found[part[0]] = item
            else rest.push(item)
        })
        return { found, rest }
    }

}


export default Value
