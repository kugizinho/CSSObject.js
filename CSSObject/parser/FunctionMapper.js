import IFunctionMapper from "../enums/IFunctionMapper.js"
import Value from "../utils/Value.js"


/** reverse index, built once (lowercase): 'rgb' -> 'COLOR', 'translatex' -> 'SINGLE', ... */
const FORMAT_BY_FUNCTION = new Map(
    Object.entries(IFunctionMapper).flatMap(([ format, { functions } ]) => functions.map(name => [ name.toLowerCase(), format ]))
)


/**
 * Class FunctionMapper
 * parts with names of the values of a function (see `IFunctionMapper`)
 *
 *   FunctionMapper.map('rgb', items)       -> { r, g, b, alpha }
 *   FunctionMapper.map('translate', items) -> { x, y }
 *   function out of the table (`calc`, `attr`...) -> null (only `values`)
 *
 * @class FunctionMapper
 */
class FunctionMapper {

    /**
     * fields (parts with names) of a function
     * @param {string} name function name
     * @param {object[]} items items read inside the function (`ValueParser`)
     * @returns {object|null}
     */
    static map(name, items) {
        // css function names are case-insensitive (`RGBA(...)`)
        const lower = name.toLowerCase()
        const format = FORMAT_BY_FUNCTION.get(lower)
        if (!format) return null

        const mapper = FunctionMapper[`__${format}`] || FunctionMapper.__byPosition
        return mapper(items, IFunctionMapper[format], lower)
    }

    /**
     * channels + alpha: `rgb(255 0 0 / 50%)`, `rgba(255, 0, 0, 0.5)`
     * @private
     */
    static __COLOR(items, format, name) {
        const [ main, alpha ] = Value.split(items, '/')
        const channels = Value.withoutCommas(main)
        const values = Object.fromEntries(format.channels[name].map((channel, index) => [ channel, channels[index] ?? null ]))
        values.alpha = alpha ? Value.part(alpha) : (channels[3] ?? Value.number(1))
        return values
    }

    /**
     * color space + channels + alpha: `color(display-p3 1 0 0 / 0.5)`
     * @private
     */
    static __COLOR_SPACE(items, format) {
        const [ main, alpha ] = Value.split(items, '/')
        const parts = Value.withoutCommas(main)
        const values = Object.fromEntries(format.parts.map((part, index) => [ part, parts[index] ?? null ]))
        values.alpha = alpha ? Value.part(alpha) : Value.number(1)
        return values
    }

    /**
     * x and y, with the default of y by function: `translate(10px)` -> y: 0, `scale(2)` -> y: 2
     * @private
     */
    static __X_Y(items, format, name) {
        const [ x, y ] = Value.withoutCommas(items)
        const fallback = format.defaults[name].y
        return { x, y: y ?? (fallback == 'x' ? x : Value.number(fallback)) }
    }

    /**
     * candidates: `min(100%, 600px)`
     * @private
     */
    static __CANDIDATES(items) {
        return { candidates: Value.split(items, ',').map(Value.part) }
    }

    /**
     * direction + color stops: `linear-gradient(to right, red, blue 50%)`
     * @private
     */
    static __LINEAR_GRADIENT(items) {
        const groups = Value.split(items, ',')
        const header = FunctionMapper.__gradientHeader(groups)
        return {
            direction: Value.part(header) ?? Value.keyword('to bottom'),
            stops: FunctionMapper.__colorStops(header ? groups.slice(1) : groups),
        }
    }

    /**
     * shape, size, position + color stops: `radial-gradient(circle closest-side at center, red, blue)`
     * before `at`: shape and size; after: position
     * @private
     */
    static __RADIAL_GRADIENT(items) {
        const groups = Value.split(items, ',')
        const header = FunctionMapper.__gradientHeader(groups)
        const parts = header || []

        const at = parts.findIndex(Value.isKeyword('at'))
        const before = at < 0 ? parts : parts.slice(0, at)
        const after = at < 0 ? [] : parts.slice(at + 1)

        const shape = before.find(Value.isKeyword('circle', 'ellipse'))
        const size = before.filter(item => item != shape)
        // without shape: 1 size = circle, else ellipse (css rule)
        const lengths = size.filter(item => item.type == 'value')

        return {
            shape: shape ?? Value.keyword(lengths.length == 1 ? 'circle' : 'ellipse'),
            size: Value.part(size) ?? Value.keyword('farthest-corner'),
            position: Value.part(after) ?? Value.keyword('center'),
            stops: FunctionMapper.__colorStops(header ? groups.slice(1) : groups),
        }
    }

    /**
     * angle, position + color stops: `conic-gradient(from 45deg at 50% 50%, red, blue)`
     * @private
     */
    static __CONIC_GRADIENT(items) {
        const groups = Value.split(items, ',')
        const header = FunctionMapper.__gradientHeader(groups)
        const parts = header || []
        const from = parts.findIndex(Value.isKeyword('from'))
        const at = parts.findIndex(Value.isKeyword('at'))

        return {
            from: from >= 0 ? parts[from + 1] : Value.number(0, 'deg', 'DEGREES'),
            position: at >= 0 ? Value.part(parts.slice(at + 1)) : Value.keyword('center'),
            stops: FunctionMapper.__colorStops(header ? groups.slice(1) : groups),
        }
    }

    /**
     * shadow, color in any position: `drop-shadow(0 4px 8px red)`, `drop-shadow(red 2px 2px)`
     * @private
     */
    static __SHADOW(items) {
        const color = items.find(Value.isColor)
        const lengths = items.filter(item => item != color && item.type == 'value')
        return {
            x: lengths[0] ?? null,
            y: lengths[1] ?? null,
            blur: lengths[2] ?? Value.number(0),
            color: color ?? Value.keyword('currentcolor'),
        }
    }

    /**
     * 6 values, always: `matrix(1, 0, 0, 1, 10, 20)` (another count is invalid -> null)
     * @private
     */
    static __MATRIX(items, format) {
        const values = Value.withoutCommas(items)
        if (values.length != 6) return null
        return Object.fromEntries(format.parts.map((part, index) => [ part, values[index] ]))
    }

    /**
     * 16 values, always, in 4 rows: `matrix3d(1, 0, 0, 0, ...)`
     * @private
     */
    static __MATRIX_3D(items) {
        const values = Value.withoutCommas(items)
        if (values.length != 16) return null
        return { rows: [0, 4, 8, 12].map(start => values.slice(start, start + 4)) }
    }

    /**
     * fill rule + points: `polygon(evenodd, 0 0, 10px 0, 10px 10px)`
     * @private
     */
    static __POINTS(items) {
        const groups = Value.split(items, ',')
        const first = groups[0]
        const hasFill = first.length == 1 && Value.isKeyword('nonzero', 'evenodd')(first[0])
        const points = (hasFill ? groups.slice(1) : groups).map(([ x, y ]) => ({ x: x ?? null, y: y ?? null }))
        return { fill: hasFill ? first[0] : Value.keyword('nonzero'), points }
    }

    /**
     * radius + position: `circle(50px at center)`, `ellipse(40% 30% at 20% 50%)`
     * @private
     */
    static __SHAPE_AT(items, format, name) {
        const at = items.findIndex(Value.isKeyword('at'))
        const radius = at < 0 ? items : items.slice(0, at)
        const position = at < 0 ? [] : items.slice(at + 1)
        const values = Object.fromEntries(format.radius[name].map((part, index) => [ part, radius[index] ?? Value.keyword('closest-side') ]))
        values.position = Value.part(position) ?? Value.keyword('center')
        return values
    }

    /**
     * 1 to 4 values + rounded corners: `inset(10px 20px round 5px)`
     * @private
     */
    static __INSET(items, format) {
        const round = items.findIndex(Value.isKeyword('round'))
        const sides = Value.spread(round < 0 ? items : items.slice(0, round), format.parts)
        if (!sides) return null
        const corners = round < 0 ? null : Value.spread(Value.split(items.slice(round + 1), '/')[0], format.corners)
        return { ...sides, round: corners }
    }

    /**
     * space + colors with percentage: `color-mix(in oklch longer hue, red 40%, blue)`
     * @private
     */
    static __COLOR_MIX(items) {
        const [ method, ...colors ] = Value.split(items, ',')
        const words = method.filter(item => !Value.isKeyword('in')(item))
        const space = words[0] ?? null
        const hue = words.length > 1 ? Value.part(words.slice(1)) : null
        return {
            space,
            hue,
            colors: colors.map(group => ({
                color: group.find(item => !(item.type == 'value' && item.unit == '%')) ?? null,
                percentage: group.find(item => item.type == 'value' && item.unit == '%') ?? null,
            })),
        }
    }

    /**
     * images with resolution and type: `image-set("a.png" 1x, "a.avif" type("image/avif"))`
     * @private
     */
    static __IMAGE_SET(items) {
        return {
            images: Value.split(items, ',').map(group => ({
                image: group.find(item => item.type == 'string' || Value.isFunction('url', 'linear-gradient', 'radial-gradient', 'conic-gradient')(item)) ?? null,
                resolution: group.find(item => item.type == 'value') ?? Value.number(1, 'x', 'X'),
                type: group.find(Value.isFunction('type')) ?? null,
            })),
        }
    }

    /**
     * easing by points: `linear(0, 0.25 75%, 1)` -> output + input (one or two percentages)
     * @private
     */
    static __LINEAR_EASING(items) {
        return {
            stops: Value.split(items, ',').map(([ output, ...input ]) => ({
                output: output ?? null,
                input: Value.part(input),
            })),
        }
    }

    /**
     * anchor name, side (or size) and fallback: `anchor(--tooltip right, 10px)`
     * @private
     */
    static __ANCHOR(items, format, name) {
        const [ main, ...fallback ] = Value.split(items, ',')
        const anchorName = main.find(item => item.type == 'keyword' && item.value.startsWith('--')) ?? null
        const side = main.find(item => item != anchorName) ?? null
        return { name: anchorName, [format.side[name]]: side, fallback: Value.part(fallback.flat()) }
    }

    /**
     * counter name, separator and style: `counters(item, ".", decimal)`
     * @private
     */
    static __COUNTER(items, format, name) {
        const groups = Value.split(items, ',')
        const values = Object.fromEntries(format.parts[name].map((part, index) => [ part, Value.part(groups[index]) ]))
        values.style = values.style ?? Value.keyword('decimal')
        return values
    }

    /**
     * by position: CLAMP, MINMAX, REPEAT, CUBIC_BEZIER, STEPS, SINGLE, X_Y_Z, AXIS_ANGLE, RECT, LIGHT_DARK, ENV
     * @private
     */
    static __byPosition(items, format) {
        const byComma = Value.split(items, ',')
        const groups = byComma.length > 1 ? byComma : Value.withoutCommas(items).map(item => [ item ])
        return Object.fromEntries(format.parts.map((part, index) => [ part, Value.part(groups[index]) ]))
    }

    /**
     * first argument of a gradient is a header (direction, shape...) or already a color?
     * @private
     */
    static __gradientHeader(groups) {
        const first = groups[0][0]
        if (!first) return null
        return Value.isColor(first) ? null : groups[0]
    }

    /**
     * color stops of a gradient: `red`, `blue 50%`, `blue 20% 40%`
     * @private
     */
    static __colorStops(groups) {
        return groups.map(group => ({
            color: group[0],
            position: Value.part(group.slice(1)),
        }))
    }

}


export default FunctionMapper
