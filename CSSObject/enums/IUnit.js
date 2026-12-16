/**
 * @enum IUnit
 * CSS units (key: name, value: unit)
 * @see https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/length
 */
const IUnit = {

    /** value without unit */
    NO_UNIT: 'NO_UNIT',

    // Absolute Lengths
    CENTIMETERS: 'cm',
    MILLIMETERS: 'mm',
    QUARTER_MILLIMETERS: 'Q',
    INCHES: 'in',
    PIXELS: 'px',
    PICAS: 'pc',
    POINTS: 'pt',

    // Font-relative Lengths (local)
    EM: 'em',
    EX: 'ex',
    CH: 'ch',
    CAP: 'cap',
    IC: 'ic',
    LINE_HEIGHT: 'lh',

    // Font-relative Lengths (root)
    REM: 'rem',
    REX: 'rex',
    RCH: 'rch',
    RCAP: 'rcap',
    RIC: 'ric',
    ROOT_LINE_HEIGHT: 'rlh',

    // Viewport Lengths
    VIEWPORT_WIDTH: 'vw',
    VIEWPORT_HEIGHT: 'vh',
    VMIN: 'vmin',
    VMAX: 'vmax',
    VIEWPORT_BLOCK: 'vb',
    VIEWPORT_INLINE: 'vi',

    // Small Viewport Lengths
    SMALL_VIEWPORT_WIDTH: 'svw',
    SMALL_VIEWPORT_HEIGHT: 'svh',
    SVMIN: 'svmin',
    SVMAX: 'svmax',
    SMALL_VIEWPORT_BLOCK: 'svb',
    SMALL_VIEWPORT_INLINE: 'svi',

    // Large Viewport Lengths
    LARGE_VIEWPORT_WIDTH: 'lvw',
    LARGE_VIEWPORT_HEIGHT: 'lvh',
    LVMIN: 'lvmin',
    LVMAX: 'lvmax',
    LARGE_VIEWPORT_BLOCK: 'lvb',
    LARGE_VIEWPORT_INLINE: 'lvi',

    // Dynamic Viewport Lengths
    DYNAMIC_VIEWPORT_WIDTH: 'dvw',
    DYNAMIC_VIEWPORT_HEIGHT: 'dvh',
    DVMIN: 'dvmin',
    DVMAX: 'dvmax',
    DYNAMIC_VIEWPORT_BLOCK: 'dvb',
    DYNAMIC_VIEWPORT_INLINE: 'dvi',

    // Container Query Lengths
    CONTAINER_WIDTH: 'cqw',
    CONTAINER_HEIGHT: 'cqh',
    CONTAINER_INLINE: 'cqi',
    CONTAINER_BLOCK: 'cqb',
    CQMIN: 'cqmin',
    CQMAX: 'cqmax',

    // Percentage
    PERCENTAGE: '%',

    // Angles
    DEGREES: 'deg',
    GRADIANS: 'grad',
    RADIANS: 'rad',
    TURNS: 'turn',

    // Time
    MILLISECONDS: 'ms',
    SECONDS: 's',

    // Frequency
    HERTZ: 'Hz',
    KILOHERTZ: 'kHz',

    // Resolution
    DOTS_PER_INCH: 'dpi',
    DOTS_PER_CENTIMETER: 'dpcm',
    DOTS_PER_PIXEL: 'dppx',
    X: 'x',

    // Flex
    FRACTION: 'fr',

}


export default IUnit
