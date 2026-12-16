/**
 * @enum IMedia 
 * Media Query operators and types
 */
const IMedia = {

    /** prefix operators */
    ONLY_OR_NOT: ['only', 'not'],

    /** logical operators */
    OPERATORS: ['and', 'not', 'only', 'or'],

    /** media types (deprecated types are kept to parse old css) */
    MEDIA_TYPES: [
        'all', // default
        'print',
        'screen',
        // deprecated
        'tv',
        'tty',
        'aural',
        'braille',
        'handheld',
        'embossed',
        'projection',
    ],

    /** deprecated media types */
    DEPRECATED_MEDIA_TYPES: ['tv', 'tty', 'aural', 'braille', 'handheld', 'embossed', 'projection'],

    /** media features (accept `min-` and `max-` prefix when they are ranges) */
    MEDIA_FEATURES: [
        'any-hover', 'any-pointer', 'aspect-ratio', 'color', 'color-gamut', 'color-index',
        'device-aspect-ratio', 'device-height', 'device-posture', 'device-width', 'display-mode',
        'dynamic-range', 'forced-colors', 'grid', 'height', 'horizontal-viewport-segments', 'hover',
        'inverted-colors', 'monochrome', 'orientation', 'overflow-block', 'overflow-inline', 'pointer',
        'prefers-color-scheme', 'prefers-contrast', 'prefers-reduced-data', 'prefers-reduced-motion',
        'prefers-reduced-transparency', 'resolution', 'scan', 'scripting', 'shape', 'update',
        'vertical-viewport-segments', 'video-dynamic-range', 'width',
    ],

    /** deprecated media features */
    DEPRECATED_MEDIA_FEATURES: ['device-aspect-ratio', 'device-height', 'device-width'],

}


export default IMedia
