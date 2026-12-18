/**
 * @enum IFunctionMapper
 * Formats of function values
 * each format has the names of its parts and the functions that follow it
 * (used by `FunctionMapper` to build `FunctionRule.values`)
 */
const IFunctionMapper = {

    /** color channels + alpha (after `/`, or 4th value in the old syntax with commas) */
    COLOR: {
        channels: {
            'rgb': ['r', 'g', 'b'],
            'rgba': ['r', 'g', 'b'],
            'hsl': ['h', 's', 'l'],
            'hsla': ['h', 's', 'l'],
            'hwb': ['h', 'w', 'b'],
            'lab': ['l', 'a', 'b'],
            'lch': ['l', 'c', 'h'],
            'oklab': ['l', 'a', 'b'],
            'oklch': ['l', 'c', 'h'],
        },
        functions: ['rgb', 'rgba', 'hsl', 'hsla', 'hwb', 'lab', 'lch', 'oklab', 'oklch'],
    },

    /** `color(space c1 c2 c3 / alpha)` */
    COLOR_SPACE: {
        parts: ['space', 'c1', 'c2', 'c3'],
        functions: ['color'],
    },

    /** 1 or 2 values; default of `y`: a number, or `'x'` (the same value of x) */
    X_Y: {
        parts: ['x', 'y'],
        defaults: {
            'translate': { y: 0 },
            'skew': { y: 0 },
            'scale': { y: 'x' },
        },
        functions: ['translate', 'scale', 'skew'],
    },

    /** 3 values */
    X_Y_Z: {
        parts: ['x', 'y', 'z'],
        functions: ['translate3d', 'scale3d'],
    },

    /** axis + angle: `rotate3d(1, 1, 0, 45deg)` */
    AXIS_ANGLE: {
        parts: ['x', 'y', 'z', 'angle'],
        functions: ['rotate3d'],
    },

    /** top, right, bottom, left: `rect(0, 10px, 20px, 0)` (old `clip`) */
    RECT: {
        parts: ['top', 'right', 'bottom', 'left'],
        functions: ['rect'],
    },

    /** 1 value */
    SINGLE: {
        parts: ['value'],
        functions: [
            'rotate', 'rotateX', 'rotateY', 'rotateZ',
            'translateX', 'translateY', 'translateZ',
            'scaleX', 'scaleY', 'scaleZ', 'skewX', 'skewY', 'perspective',
            'blur', 'brightness', 'contrast', 'grayscale', 'hue-rotate',
            'invert', 'opacity', 'saturate', 'sepia',
            'format', 'local',
        ],
    },

    /** `clamp(min, preferred, max)` */
    CLAMP: {
        parts: ['min', 'preferred', 'max'],
        functions: ['clamp'],
    },

    /** `minmax(min, max)` */
    MINMAX: {
        parts: ['min', 'max'],
        functions: ['minmax'],
    },

    /** `repeat(count, tracks)` */
    REPEAT: {
        parts: ['count', 'tracks'],
        functions: ['repeat'],
    },

    /** `cubic-bezier(x1, y1, x2, y2)` */
    CUBIC_BEZIER: {
        parts: ['x1', 'y1', 'x2', 'y2'],
        functions: ['cubic-bezier'],
    },

    /** `steps(count, position)` */
    STEPS: {
        parts: ['count', 'position'],
        functions: ['steps'],
    },

    /** candidates, the browser chooses the smallest or the largest (`min(100%, 600px)`) */
    CANDIDATES: {
        functions: ['min', 'max'],
    },

    /** math: keeps the expression with the operators (`calc(100% - 10px)`)
     *  the empty name is a group of parentheses inside a math function: `calc((100% - 10px) / 2)` */
    EXPRESSION: {
        functions: ['calc', ''],
    },

    /** optional direction + color stops */
    LINEAR_GRADIENT: {
        functions: ['linear-gradient', 'repeating-linear-gradient'],
    },

    /** optional shape, size and position (`at`) + color stops */
    RADIAL_GRADIENT: {
        functions: ['radial-gradient', 'repeating-radial-gradient'],
    },

    /** optional angle (`from`) and position (`at`) + color stops */
    CONIC_GRADIENT: {
        functions: ['conic-gradient', 'repeating-conic-gradient'],
    },

    /** by the type, in any order: `drop-shadow(red 2px 2px)` or `drop-shadow(2px 2px red)` */
    SHADOW: {
        functions: ['drop-shadow'],
    },

}


export default IFunctionMapper
