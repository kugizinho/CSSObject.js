import IValueMapper from "../enums/IValueMapper.js"
import Value from "../utils/Value.js"


/** reverse index, built once: 'margin' -> 'BOX', 'gap' -> 'ROW_COLUMN', ... */
const FORMAT_BY_PROPERTY = new Map(
    Object.entries(IValueMapper).flatMap(([ format, { properties } ]) => properties.map(name => [ name, format ]))
)

const BORDER_STYLES = ['none', 'hidden', 'dotted', 'dashed', 'solid', 'double', 'groove', 'ridge', 'inset', 'outset']
const TIMING_KEYWORDS = ['ease', 'linear', 'ease-in', 'ease-out', 'ease-in-out', 'step-start', 'step-end']
const FONT_SIZES = ['xx-small', 'x-small', 'small', 'medium', 'large', 'x-large', 'xx-large', 'smaller', 'larger']
const FONT_STRETCHES = ['ultra-condensed', 'extra-condensed', 'condensed', 'semi-condensed', 'semi-expanded', 'expanded', 'extra-expanded', 'ultra-expanded']


/**
 * Class PropertyMapper
 * parts with names of the value of a property (`Rule.fields`, see `IValueMapper`)
 *
 *   PropertyMapper.map('margin', items) -> { top, right, bottom, left }
 *   PropertyMapper.map('font', items)   -> { style, weight, size, lineHeight, family }
 *   property out of the table, invalid value or with variable -> null
 *
 * @class PropertyMapper
 */
class PropertyMapper {

    /**
     * parts with names of the value of a property
     * @param {string} property
     * @param {object[]} items items of the value (`ValueParser`)
     * @returns {object|null}
     */
    static map(property, items) {
        const format = FORMAT_BY_PROPERTY.get(property)
        if (!format) return null

        if (format == 'BY_TYPE') {
            // `border: var(--b)`: the variable can be the whole shorthand, it can't be guessed
            if (items.some(item => item.type == 'variable')) return null
            return PropertyMapper[`__${property.replace(/-/g, '_')}`](items)
        }

        const mapper = PropertyMapper[`__${format}`]
        return mapper ? mapper(items, IValueMapper[format]) : PropertyMapper.__spread(items, IValueMapper[format].parts)
    }

    /**
     * spread 1 to 4 (or 1 to 2) values in the parts
     * @private
     */
    static __spread(items, parts) {
        return Value.spread(items, parts)
    }

    /**
     * corners, horizontal / vertical: `border-radius: 10px 20px / 5px`
     * @private
     */
    static __CORNERS(items, format) {
        const [ horizontal, vertical ] = Value.split(items, '/')
        return {
            horizontal: PropertyMapper.__spread(horizontal, format.parts),
            vertical: PropertyMapper.__spread(vertical ?? horizontal, format.parts),
        }
    }

    /**
     * start / end: `grid-row: 1 / span 2`
     * without end: the same name if the start is a name (`header`), else `auto`
     * @private
     */
    static __SLASH_START_END(items) {
        const [ start, end ] = Value.split(items, '/')
        const startPart = Value.part(start)
        const isName = startPart?.type == 'keyword' && startPart.value != 'auto' && startPart.value != 'span'
        return { start: startPart, end: Value.part(end) ?? (isName ? startPart : Value.keyword('auto')) }
    }

    /**
     * row start / column start / row end / column end: `grid-area: 1 / 2 / 3 / 4`, `grid-area: header`
     * @private
     */
    static __SLASH_AREA(items) {
        const groups = Value.split(items, '/').map(Value.part)
        const isName = part => part?.type == 'keyword' && part.value != 'auto'
        const rowStart = groups[0]
        const columnStart = groups[1] ?? (isName(rowStart) ? rowStart : Value.keyword('auto'))
        const rowEnd = groups[2] ?? (isName(rowStart) ? rowStart : Value.keyword('auto'))
        const columnEnd = groups[3] ?? (isName(columnStart) ? columnStart : Value.keyword('auto'))
        return { rowStart, columnStart, rowEnd, columnEnd }
    }

    /**
     * width / height: `aspect-ratio: 16 / 9`, `aspect-ratio: auto 4/3`
     * @private
     */
    static __SLASH_RATIO(items) {
        const auto = items.find(Value.isKeyword('auto')) ?? null
        const [ width, height ] = Value.split(items.filter(item => item != auto), '/')
        return { auto: auto != null, width: Value.part(width), height: Value.part(height) ?? Value.number(1) }
    }

    /**
     * properties with commas are a list of layers (only one layer -> the object)
     * @private
     */
    static __layers(items, mapLayer) {
        const list = Value.split(items, ',').map(mapLayer)
        return list.length == 1 ? list[0] : list
    }

    /** @private */
    static __isTiming(item) {
        return Value.isKeyword(...TIMING_KEYWORDS)(item) || Value.isFunction('cubic-bezier', 'steps', 'linear')(item)
    }

    /**
     * `border: 1px solid red` (any order)
     * @private
     */
    static __border(items) {
        return Value.claim(items, [
            ['width', item => Value.isLength(item) || Value.isKeyword('thin', 'medium', 'thick')(item)],
            ['style', Value.isKeyword(...BORDER_STYLES)],
            ['color', Value.isColor],
        ]).found
    }

    /**
     * `outline: 2px dashed blue` (same of border)
     * @private
     */
    static __outline(items) {
        return PropertyMapper.__border(items)
    }

    /**
     * `font: [style] [variant] [weight] [stretch] size [/ line-height] family, family...`
     * @private
     */
    static __font(items) {
        const [ main, ...otherFamilies ] = Value.split(items, ',')
        const sizeIndex = main.findIndex(item => Value.isLength(item) || Value.isKeyword(...FONT_SIZES)(item))
        if (sizeIndex < 0) return null   // system fonts: `font: menu`, `font: caption`

        const before = main.slice(0, sizeIndex)
        const after = main.slice(sizeIndex + 1)
        const hasLineHeight = after[0]?.type == 'operator' && after[0].value == '/'

        const { found } = Value.claim(before, [
            ['style', Value.isKeyword('italic', 'oblique')],
            ['variant', Value.isKeyword('small-caps')],
            ['weight', item => Value.isKeyword('bold', 'bolder', 'lighter')(item) || (Value.isNumber(item) && item.value >= 1 && item.value <= 1000)],
            ['stretch', Value.isKeyword(...FONT_STRETCHES)],
        ])

        return {
            ...found,
            size: main[sizeIndex],
            lineHeight: hasLineHeight ? after[1] : Value.keyword('normal'),
            family: [ Value.part(after.slice(hasLineHeight ? 2 : 0)), ...otherFamilies.map(Value.part) ].filter(family => family != null),
        }
    }

    /**
     * `transition: opacity .3s ease 1s, transform 200ms` (1st time: duration, 2nd: delay)
     * @private
     */
    static __transition(items) {
        return PropertyMapper.__layers(items, layer => Value.claim(layer, [
            ['duration', Value.isTime],
            ['delay', Value.isTime],
            ['timing', PropertyMapper.__isTiming],
            ['property', item => item.type == 'keyword'],
        ]).found)
    }

    /**
     * `animation: spin 2s linear infinite, fade 1s 0.5s reverse both`
     * @private
     */
    static __animation(items) {
        return PropertyMapper.__layers(items, layer => Value.claim(layer, [
            ['duration', Value.isTime],
            ['delay', Value.isTime],
            ['timing', PropertyMapper.__isTiming],
            ['iterations', item => Value.isKeyword('infinite')(item) || Value.isNumber(item)],
            ['direction', Value.isKeyword('normal', 'reverse', 'alternate', 'alternate-reverse')],
            ['fill', Value.isKeyword('none', 'forwards', 'backwards', 'both')],
            ['state', Value.isKeyword('running', 'paused')],
            ['name', item => item.type == 'keyword' || item.type == 'string'],
        ]).found)
    }

    /**
     * `box-shadow: inset 0 1px 2px 0 rgb(0 0 0 / 20%), 0 0 5px red` (layers)
     * lengths in order: x, y, blur, spread; `inset` and the color in any position
     * @private
     */
    static __box_shadow(items) {
        return PropertyMapper.__layers(items, layer => {
            if (layer.length == 1 && Value.isKeyword('none')(layer[0])) return { none: true }
            const inset = layer.find(Value.isKeyword('inset')) ?? null
            const lengths = layer.filter(Value.isLength)
            const color = layer.find(item => item != inset && !Value.isLength(item) && Value.isColor(item))
            return {
                inset: inset != null,
                x: lengths[0] ?? null,
                y: lengths[1] ?? null,
                blur: lengths[2] ?? Value.number(0),
                spread: lengths[3] ?? Value.number(0),
                color: color ?? Value.keyword('currentcolor'),
            }
        })
    }

    /**
     * `text-shadow: 1px 1px 2px black, 0 0 1em red` (layers): x, y, blur and the color in any position
     * @private
     */
    static __text_shadow(items) {
        return PropertyMapper.__layers(items, layer => {
            if (layer.length == 1 && Value.isKeyword('none')(layer[0])) return { none: true }
            const lengths = layer.filter(Value.isLength)
            const color = layer.find(item => !Value.isLength(item) && Value.isColor(item))
            return {
                x: lengths[0] ?? null,
                y: lengths[1] ?? null,
                blur: lengths[2] ?? Value.number(0),
                color: color ?? Value.keyword('currentcolor'),
            }
        })
    }

    /**
     * `background: #fff url(x.png) no-repeat right 8px top 8px / 16px 16px, ...`
     * @private
     */
    static __background(items) {
        return PropertyMapper.__layers(items, layer => {
            // position / size
            const [ beforeSlash, afterSlash = [] ] = Value.split(layer, '/')
            const isSize = item => Value.isLength(item) || Value.isKeyword('cover', 'contain', 'auto')(item)
            const sizeEnd = afterSlash.findIndex(item => !isSize(item))
            const size = sizeEnd < 0 ? afterSlash : afterSlash.slice(0, sizeEnd)
            const afterSize = afterSlash.slice(size.length)

            const { found, rest } = Value.claim([ ...beforeSlash, ...afterSize ], [
                ['image', item => Value.isFunction('url', 'linear-gradient', 'radial-gradient', 'conic-gradient', 'image-set')(item) || Value.isKeyword('none')(item)],
                ['repeat', Value.isKeyword('repeat', 'no-repeat', 'repeat-x', 'repeat-y', 'space', 'round')],
                ['attachment', Value.isKeyword('scroll', 'fixed', 'local')],
                ['origin', Value.isKeyword('border-box', 'padding-box', 'content-box')],
                ['clip', Value.isKeyword('border-box', 'padding-box', 'content-box', 'text')],
            ])

            const isPosition = item => Value.isLength(item) || Value.isKeyword('left', 'right', 'top', 'bottom', 'center')(item)
            const position = rest.filter(isPosition)
            const color = rest.filter(item => !position.includes(item) && Value.isColor(item))

            return {
                ...found,
                ...(position.length > 0 && { position: Value.part(position) }),
                ...(size.length > 0 && { size: Value.part(size) }),
                ...(color.length > 0 && { color: Value.part(color) }),
            }
        })
    }

}


export default PropertyMapper
