/**
 * @enum IValueMapper
 * Formats of property values
 * each format has the names of its parts and the properties that follow it
 * (used by `PropertyMapper` to build `Rule.fields`)
 */
const IValueMapper = {

    /** 1 to 4 values: top, right, bottom, left (`margin: 10px 20px`) */
    BOX: {
        parts: ['top', 'right', 'bottom', 'left'],
        properties: [
            'margin', 'padding', 'inset',
            'scroll-margin', 'scroll-padding',
            'border-width', 'border-style', 'border-color',
            'border-image-width', 'border-image-outset',
        ],
    },

    /** 1 to 4 corners; with `/`: horizontal / vertical (`border-radius: 10px / 5px`) */
    CORNERS: {
        parts: ['topLeft', 'topRight', 'bottomRight', 'bottomLeft'],
        slash: ['horizontal', 'vertical'],
        properties: ['border-radius'],
    },

    /** 1 or 2 values: start and end of an axis (`margin-inline: 10px 20px`) */
    START_END: {
        parts: ['start', 'end'],
        properties: [
            'margin-block', 'margin-inline',
            'padding-block', 'padding-inline',
            'inset-block', 'inset-inline',
            'scroll-margin-block', 'scroll-margin-inline',
            'scroll-padding-block', 'scroll-padding-inline',
        ],
    },

    /** 1 or 2 values: row and column (`gap: 10px 20px`) */
    ROW_COLUMN: {
        parts: ['row', 'column'],
        properties: ['gap'],
    },

    /** 1 or 2 values: x and y axis (`overflow: hidden auto`) */
    X_Y: {
        parts: ['x', 'y'],
        properties: ['overflow', 'overscroll-behavior'],
    },

    /** 1 or 2 values: align and justify (`place-items: center start`) */
    ALIGN_JUSTIFY: {
        parts: ['align', 'justify'],
        properties: ['place-items', 'place-content', 'place-self'],
    },

    /** `/`: start / end (`grid-row: 1 / span 2`); without end: `auto`, or the same name */
    SLASH_START_END: {
        slash: ['start', 'end'],
        properties: ['grid-row', 'grid-column'],
    },

    /** `/`: row start / column start / row end / column end (`grid-area: 1 / 2 / 3 / 4`) */
    SLASH_AREA: {
        slash: ['rowStart', 'columnStart', 'rowEnd', 'columnEnd'],
        properties: ['grid-area'],
    },

    /** `/`: width / height (`aspect-ratio: 16 / 9`); without height: 1 */
    SLASH_RATIO: {
        slash: ['width', 'height'],
        properties: ['aspect-ratio'],
    },

    /** by the type of each item, in any order (`border: dashed red 1px`) */
    BY_TYPE: {
        properties: ['font', 'border', 'outline', 'transition', 'animation', 'background', 'box-shadow', 'text-shadow'],
    },

}


export default IValueMapper
