import ICSS from "./ICSS.js"
import IStatmentType from "./IStatmentType.js"


/**
 * @enum ICSSStatments
 * CSS at-rules (statments)
 *
 * - KEY: name after `@`
 * - LIST: name of the list in `Stylesheet.statments`
 * - DELIMITER: end of the statment
 * - TYPE: what the statment contains (IStatmentType)
 * - FORMS: other types the statment accepts (ex: `@layer a;` and `@layer a { }`)
 * - DESCRIPTORS: descriptors accepted inside the block
 * - NESTED: at-rules accepted inside the block
 * - DEPRECATED: deprecated at-rule
 *
 * each statment has a rule class (see `StatmentsParser`), that extends
 * the base class of its type (`rules/groups`)
 *
 * @see https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules
 */
const ICSSStatments = {

    /** @charset "UTF-8"; */
    CHARSET: {
        KEY: 'charset',
        LIST: 'charsets',
        DELIMITER: ICSS.SEMICOLON,
        TYPE: IStatmentType.STATMENT,
    },

    /** @import url("a.css") layer(x) supports(...) screen; */
    IMPORT: {
        KEY: 'import',
        LIST: 'imports',
        DELIMITER: ICSS.SEMICOLON,
        TYPE: IStatmentType.STATMENT,
    },

    /** @namespace svg url(http://www.w3.org/2000/svg); */
    NAMESPACE: {
        KEY: 'namespace',
        LIST: 'namespaces',
        DELIMITER: ICSS.SEMICOLON,
        TYPE: IStatmentType.STATMENT,
    },

    /** @layer base, theme;  |  @layer base { ... } */
    LAYER: {
        KEY: 'layer',
        LIST: 'layers',
        DELIMITER: ICSS.BLOCK.DOUBLE_END,
        TYPE: IStatmentType.GROUP,
        FORMS: [IStatmentType.STATMENT],
    },

    /** @media screen and (min-width: 900px) { ... } */
    MEDIA: {
        KEY: 'media',
        LIST: 'medias',
        DELIMITER: ICSS.BLOCK.DOUBLE_END,
        TYPE: IStatmentType.CONDITIONAL_GROUP,
    },

    /** @supports (display: grid) { ... } */
    SUPPORTS: {
        KEY: 'supports',
        LIST: 'supports',
        DELIMITER: ICSS.BLOCK.DOUBLE_END,
        TYPE: IStatmentType.CONDITIONAL_GROUP,
    },

    /** @container sidebar (min-width: 400px) { ... } */
    CONTAINER: {
        KEY: 'container',
        LIST: 'containers',
        DELIMITER: ICSS.BLOCK.DOUBLE_END,
        TYPE: IStatmentType.CONDITIONAL_GROUP,
    },

    /** @scope (.card) to (.content) { ... } */
    SCOPE: {
        KEY: 'scope',
        LIST: 'scopes',
        DELIMITER: ICSS.BLOCK.DOUBLE_END,
        TYPE: IStatmentType.GROUP,
    },

    /** @starting-style { ... } */
    STARTING_STYLE: {
        KEY: 'starting-style',
        LIST: 'startingstyles',
        DELIMITER: ICSS.BLOCK.DOUBLE_END,
        TYPE: IStatmentType.GROUP,
    },

    /** @keyframes name { from { ... } to { ... } } */
    KEYFRAME: {
        KEY: 'keyframes',
        LIST: 'keyframes',
        DELIMITER: ICSS.BLOCK.DOUBLE_END,
        TYPE: IStatmentType.KEYFRAMES,
    },

    /** @font-face { font-family: x; src: url(x.woff2); } */
    FONTFACE: {
        KEY: 'font-face',
        LIST: 'fontfaces',
        DELIMITER: ICSS.BLOCK.END,
        TYPE: IStatmentType.DESCRIPTORS,
        DESCRIPTORS: [
            'ascent-override', 'descent-override', 'font-display', 'font-family',
            'font-feature-settings', 'font-stretch', 'font-style', 'font-variation-settings',
            'font-weight', 'line-gap-override', 'size-adjust', 'src', 'unicode-range',
        ],
    },

    /** @font-feature-values Font One { @styleset { nice-style: 12; } } */
    FONT_FEATURE_VALUES: {
        KEY: 'font-feature-values',
        LIST: 'fontfeaturevalues',
        DELIMITER: ICSS.BLOCK.DOUBLE_END,
        TYPE: IStatmentType.NESTED_AT_RULES,
        DESCRIPTORS: ['font-display'],
        NESTED: ['swash', 'annotation', 'ornaments', 'stylistic', 'styleset', 'character-variant'],
    },

    /** @font-palette-values --name { font-family: x; base-palette: 1; } */
    FONT_PALETTE_VALUES: {
        KEY: 'font-palette-values',
        LIST: 'fontpalettevalues',
        DELIMITER: ICSS.BLOCK.END,
        TYPE: IStatmentType.DESCRIPTORS,
        DESCRIPTORS: ['base-palette', 'font-family', 'override-colors'],
    },

    /** @counter-style name { system: cyclic; symbols: "*"; } */
    COUNTER_STYLE: {
        KEY: 'counter-style',
        LIST: 'counterstyles',
        DELIMITER: ICSS.BLOCK.END,
        TYPE: IStatmentType.DESCRIPTORS,
        DESCRIPTORS: [
            'additive-symbols', 'fallback', 'negative', 'pad', 'prefix',
            'range', 'speak-as', 'suffix', 'symbols', 'system',
        ],
    },

    /** @page :first { margin: 1in; @top-center { content: "x"; } } */
    PAGE: {
        KEY: 'page',
        LIST: 'pages',
        DELIMITER: ICSS.BLOCK.END,
        TYPE: IStatmentType.DESCRIPTORS,
        DESCRIPTORS: ['page-orientation', 'size'],
        NESTED: [
            'top-left-corner', 'top-left', 'top-center', 'top-right', 'top-right-corner',
            'bottom-left-corner', 'bottom-left', 'bottom-center', 'bottom-right', 'bottom-right-corner',
            'left-top', 'left-middle', 'left-bottom', 'right-top', 'right-middle', 'right-bottom',
        ],
    },

    /** @property --x { syntax: "<length>"; inherits: false; initial-value: 0px; } */
    PROPERTY: {
        KEY: 'property',
        LIST: 'properties',
        DELIMITER: ICSS.BLOCK.END,
        TYPE: IStatmentType.DESCRIPTORS,
        DESCRIPTORS: ['inherits', 'initial-value', 'syntax'],
    },

    /** @position-try --name { position-area: top; } */
    POSITION_TRY: {
        KEY: 'position-try',
        LIST: 'positiontries',
        DELIMITER: ICSS.BLOCK.END,
        TYPE: IStatmentType.DESCRIPTORS,
    },

    /** @view-transition { navigation: auto; } */
    VIEW_TRANSITION: {
        KEY: 'view-transition',
        LIST: 'viewtransitions',
        DELIMITER: ICSS.BLOCK.END,
        TYPE: IStatmentType.DESCRIPTORS,
        DESCRIPTORS: ['navigation', 'types'],
    },

    /** @color-profile --name { src: url(x.icc); } */
    COLOR_PROFILE: {
        KEY: 'color-profile',
        LIST: 'colorprofiles',
        DELIMITER: ICSS.BLOCK.END,
        TYPE: IStatmentType.DESCRIPTORS,
        DESCRIPTORS: ['src', 'rendering-intent', 'components'],
    },

    /** @custom-media --narrow (max-width: 30em); */
    CUSTOM_MEDIA: {
        KEY: 'custom-media',
        LIST: 'custommedias',
        DELIMITER: ICSS.SEMICOLON,
        TYPE: IStatmentType.STATMENT,
    },

    /** @function --name(--a) { result: ...; } */
    FUNCTION: {
        KEY: 'function',
        LIST: 'functions',
        DELIMITER: ICSS.BLOCK.END,
        TYPE: IStatmentType.DESCRIPTORS,
    },

    /** @document url(...) { ... } (deprecated) */
    DOCUMENT: {
        KEY: 'document',
        LIST: 'documents',
        DELIMITER: ICSS.BLOCK.DOUBLE_END,
        TYPE: IStatmentType.CONDITIONAL_GROUP,
        DEPRECATED: true,
    },

}


export default ICSSStatments
