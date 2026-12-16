import IStatementType from "./IStatementType.js"


/**
 * @enum ICSSStatements
 * CSS at-rules (statements)
 *
 * - KEY: name after `@`
 * - LIST: name of the list in `Stylesheet.statements`
 * - TYPE: what the statement contains (IStatementType)
 * - FORMS: other types the statement accepts (ex: `@layer a;` and `@layer a { }`)
 * - DESCRIPTORS: descriptors accepted inside the block
 * - NESTED: at-rules accepted inside the block
 * - DEPRECATED: deprecated at-rule
 *
 * each statement has a rule class (see `parser/Statements.js`), that extends
 * the base class of its type (`rules/groups`)
 *
 * @see https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules
 */
const ICSSStatements = {

    /** @charset "UTF-8"; */
    CHARSET: {
        KEY: 'charset',
        LIST: 'charsets',
        TYPE: IStatementType.STATEMENT,
    },

    /** @import url("a.css") layer(x) supports(...) screen; */
    IMPORT: {
        KEY: 'import',
        LIST: 'imports',
        TYPE: IStatementType.STATEMENT,
    },

    /** @namespace svg url(http://www.w3.org/2000/svg); */
    NAMESPACE: {
        KEY: 'namespace',
        LIST: 'namespaces',
        TYPE: IStatementType.STATEMENT,
    },

    /** @layer base, theme;  |  @layer base { ... } */
    LAYER: {
        KEY: 'layer',
        LIST: 'layers',
        TYPE: IStatementType.GROUP,
        FORMS: [IStatementType.STATEMENT],
    },

    /** @media screen and (min-width: 900px) { ... } */
    MEDIA: {
        KEY: 'media',
        LIST: 'medias',
        TYPE: IStatementType.CONDITIONAL_GROUP,
    },

    /** @supports (display: grid) { ... } */
    SUPPORTS: {
        KEY: 'supports',
        LIST: 'supports',
        TYPE: IStatementType.CONDITIONAL_GROUP,
    },

    /** @container sidebar (min-width: 400px) { ... } */
    CONTAINER: {
        KEY: 'container',
        LIST: 'containers',
        TYPE: IStatementType.CONDITIONAL_GROUP,
    },

    /** @scope (.card) to (.content) { ... } */
    SCOPE: {
        KEY: 'scope',
        LIST: 'scopes',
        TYPE: IStatementType.GROUP,
    },

    /** @starting-style { ... } */
    STARTING_STYLE: {
        KEY: 'starting-style',
        LIST: 'startingstyles',
        TYPE: IStatementType.GROUP,
    },

    /** @keyframes name { from { ... } to { ... } } */
    KEYFRAME: {
        KEY: 'keyframes',
        LIST: 'keyframes',
        TYPE: IStatementType.KEYFRAMES,
    },

    /** @font-face { font-family: x; src: url(x.woff2); } */
    FONTFACE: {
        KEY: 'font-face',
        LIST: 'fontfaces',
        TYPE: IStatementType.DESCRIPTORS,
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
        TYPE: IStatementType.NESTED_AT_RULES,
        DESCRIPTORS: ['font-display'],
        NESTED: ['swash', 'annotation', 'ornaments', 'stylistic', 'styleset', 'character-variant'],
    },

    /** @font-palette-values --name { font-family: x; base-palette: 1; } */
    FONT_PALETTE_VALUES: {
        KEY: 'font-palette-values',
        LIST: 'fontpalettevalues',
        TYPE: IStatementType.DESCRIPTORS,
        DESCRIPTORS: ['base-palette', 'font-family', 'override-colors'],
    },

    /** @counter-style name { system: cyclic; symbols: "*"; } */
    COUNTER_STYLE: {
        KEY: 'counter-style',
        LIST: 'counterstyles',
        TYPE: IStatementType.DESCRIPTORS,
        DESCRIPTORS: [
            'additive-symbols', 'fallback', 'negative', 'pad', 'prefix',
            'range', 'speak-as', 'suffix', 'symbols', 'system',
        ],
    },

    /** @page :first { margin: 1in; @top-center { content: "x"; } } */
    PAGE: {
        KEY: 'page',
        LIST: 'pages',
        TYPE: IStatementType.DESCRIPTORS,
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
        TYPE: IStatementType.DESCRIPTORS,
        DESCRIPTORS: ['inherits', 'initial-value', 'syntax'],
    },

    /** @position-try --name { position-area: top; } */
    POSITION_TRY: {
        KEY: 'position-try',
        LIST: 'positiontries',
        TYPE: IStatementType.DESCRIPTORS,
    },

    /** @view-transition { navigation: auto; } */
    VIEW_TRANSITION: {
        KEY: 'view-transition',
        LIST: 'viewtransitions',
        TYPE: IStatementType.DESCRIPTORS,
        DESCRIPTORS: ['navigation', 'types'],
    },

    /** @color-profile --name { src: url(x.icc); } */
    COLOR_PROFILE: {
        KEY: 'color-profile',
        LIST: 'colorprofiles',
        TYPE: IStatementType.DESCRIPTORS,
        DESCRIPTORS: ['src', 'rendering-intent', 'components'],
    },

    /** @custom-media --narrow (max-width: 30em); */
    CUSTOM_MEDIA: {
        KEY: 'custom-media',
        LIST: 'custommedias',
        TYPE: IStatementType.STATEMENT,
    },

    /** @function --name(--a) { result: ...; } */
    FUNCTION: {
        KEY: 'function',
        LIST: 'functions',
        TYPE: IStatementType.DESCRIPTORS,
    },

    /** @document url(...) { ... } (deprecated) */
    DOCUMENT: {
        KEY: 'document',
        LIST: 'documents',
        TYPE: IStatementType.CONDITIONAL_GROUP,
        DEPRECATED: true,
    },

}


export default ICSSStatements
