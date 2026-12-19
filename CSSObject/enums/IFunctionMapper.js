/**
 * @enum IFunctionMapper
 * Formats of function values
 * each format has the names of its parts and the functions that follow it
 * (used by `FunctionMapper` to build `FunctionRule.fields`)
 * functions out of the table (`calc`, `sin`, `attr`...) have only `values`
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
            'format', 'local', 'fit-content',
        ],
    },

    /** `light-dark(white, black)`: color for light and dark mode */
    LIGHT_DARK: {
        parts: ['light', 'dark'],
        functions: ['light-dark'],
    },

    /** `env(safe-area-inset-top, 20px)`: environment variable + fallback */
    ENV: {
        parts: ['name', 'fallback'],
        functions: ['env'],
    },

    /** `matrix(a, b, c, d, tx, ty)`: always 6 values */
    MATRIX: {
        parts: ['a', 'b', 'c', 'd', 'tx', 'ty'],
        functions: ['matrix'],
    },

    /** `matrix3d(16 values)`: 4 rows of 4 values */
    MATRIX_3D: {
        functions: ['matrix3d'],
    },

    /** `polygon([fill], x y, x y, ...)`: fill rule + list of points */
    POINTS: {
        functions: ['polygon'],
    },

    /** `circle(radius at position)`, `ellipse(radiusX radiusY at position)` */
    SHAPE_AT: {
        radius: {
            'circle': ['radius'],
            'ellipse': ['radiusX', 'radiusY'],
        },
        functions: ['circle', 'ellipse'],
    },

    /** `inset(1 to 4 values [round 1 to 4 corners])` */
    INSET: {
        parts: ['top', 'right', 'bottom', 'left'],
        corners: ['topLeft', 'topRight', 'bottomRight', 'bottomLeft'],
        functions: ['inset'],
    },

    /** `color-mix(in space [hue], color [%], color [%])` */
    COLOR_MIX: {
        functions: ['color-mix'],
    },

    /** `image-set(image resolution [type()], ...)`: resolution default `1x` */
    IMAGE_SET: {
        functions: ['image-set', '-webkit-image-set'],
    },

    /** `linear(0, 0.25 75%, 1)`: easing by points (output + optional input) */
    LINEAR_EASING: {
        functions: ['linear'],
    },

    /** `anchor([--name] side, [fallback])`, `anchor-size([--name] size, [fallback])` */
    ANCHOR: {
        side: {
            'anchor': 'side',
            'anchor-size': 'size',
        },
        functions: ['anchor', 'anchor-size'],
    },

    /** `counter(name, [style])`, `counters(name, separator, [style])`: style default `decimal` */
    COUNTER: {
        parts: {
            'counter': ['name', 'style'],
            'counters': ['name', 'separator', 'style'],
        },
        functions: ['counter', 'counters'],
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
