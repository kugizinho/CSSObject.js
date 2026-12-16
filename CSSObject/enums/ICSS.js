/**
 * @enum ICSS
 * CSS Symbols
 */
const ICSS = {

    /** Empty Character */
    EMPTY: '',

    /** At Character */
    AT: '@',

    /** Dots Character */
    DOTS: ':',

    /** Comma Character */
    COMMA: ',',

    /** Semicolon Character */
    SEMICOLON: ';',

    /** Break Line Character */
    BREAK_LINE: '\n',

    /** Important Rule Character */
    IMPORTANT: '!',

    /** Variable Index Characters */
    VARIABLE: '--',

    /** Comment Block Characters */
    COMMENT: {
        
        /** Begin Comment Block Index */
        BEGIN: '/*',
        
        /** End Comment Block Index */
        END: '*/'
    },

    /** Block Characters */
    BLOCK: {

        /** Begin Block Character */
        BEGIN: '{',
        
        /** End Block Character */
        END: '}',

        /** Double End Block Characters */
        DOUBLE_END: '}}'

    },
    
    /** Bracket Characters */
    BRACKET: {
        
        /** Begin Bracket Character */
        BEGIN: '(',
        
        /** End Bracket Character */
        END: ')',

        /** Empty Brackets Characters */
        EMPTY: '()',
        
        /** End Rule Bracket Characters */
        END_RULE: ');'

    },
    
    /** Data URI Character */
    DATA_URI: {

        /** Data URI Index Character */
        KEY: 'data:',

        /** Data URI Characters (to replace) */
        KEYS: {':': '=', ';': '&'},

        /** Data URI Characters (inverted keys) */
        VALUES: {'=': ':', '&': ';'}
    },

    /** Pseudo Characters */
    PSEUDO: {

        /** Pseudo Indexs Characters */
        KEYS: [':', '::', '@'],
        
        /** Pseudo Class Character */
        CLASS: ':',
        
        /** Pseudo Element Character */
        ELEMENT: '::',
        
        /** Pseudo Event Character (custom pseudo type) */
        EVENT: '@'
    
    },
    
    /** Regex to Commments Characters */
    REGEX_COMMENTS: /\/\*(\r|\n|.)*\*\//g,
    
    /** Regex to Functions Characters */
    REGEX_BRACKETS: /\(([^)]+)\)/,

    /** Vendor prefixes of browsers (ex: `@-webkit-keyframes`) */
    VENDORS: ['-webkit-', '-moz-', '-ms-', '-o-'],

    /** Regex Replace to CSS Characters */
    REGEX_REPLACE: (str, obj) => {
        return str.replace(new RegExp(Object.keys(obj).join('|'), 'g'), i => obj[i])
    },

    /**
     * Split Safe: split by a separator, but not inside quotes ("..." '...'),
     * brackets (...) or square brackets [...]
     *
     *   'content: "a;b"; color: red'  -> ['content: "a;b"', ' color: red']
     *   ':is(.a, .b) p, .c'           -> [':is(.a, .b) p', ' .c']
     *
     * @param {string} text
     * @param {string|RegExp} separator string, or regex tested at each position
     * @returns {string[]}
     */
    SPLIT_SAFE: (text, separator) => {
        const parts = []
        let current = '', quote = null, depth = 0

        for (let i = 0; i < text.length; i++) {
            const char = text[i]

            if (quote) {
                if (char == '\\') { current += char + (text[++i] || ''); continue }
                if (char == quote) quote = null
            }
            else if (char == '"' || char == "'") quote = char
            else if (char == '(' || char == '[') depth++
            else if ((char == ')' || char == ']') && depth > 0) depth--
            else if (depth == 0) {
                const match = typeof separator == 'string'
                    ? (text.startsWith(separator, i) ? separator : null)
                    : (text.slice(i).match(separator) || [null])[0]

                if (match != null && match.length > 0) {
                    parts.push(current)
                    current = ''
                    i += match.length - 1
                    continue
                }
            }

            current += char
        }

        parts.push(current)
        return parts
    },

    /**
     * Split Blocks: split css by blocks, counting braces (nested blocks stay inside)
     * each item is `query{body` (without the closing brace)
     *
     *   '.a { b: c; &:hover { d: e } } .f { g: h }'
     *     -> ['.a { b: c; &:hover { d: e } ', ' .f { g: h ']
     *
     * @param {string} text
     * @returns {string[]}
     */
    SPLIT_BLOCKS: (text) => {
        const items = []
        let current = '', quote = null, depth = 0

        for (let i = 0; i < text.length; i++) {
            const char = text[i]

            if (quote) {
                current += char
                if (char == '\\') { current += text[++i] || ''; continue }
                if (char == quote) quote = null
                continue
            }
            if (char == '"' || char == "'") quote = char
            if (char == '{') depth++
            if (char == '}') {
                if (depth == 0) continue
                if (--depth == 0) { items.push(current); current = ''; continue }
            }
            current += char
        }

        if (current.trim() != '') items.push(current)
        return items
    },

    /**
     * Normalize spaces: break-lines, tabs and many spaces become one space,
     * except inside quotes
     * @param {string} text
     * @returns {string}
     */
    NORMALIZE: (text) => {
        let result = '', quote = null, space = false

        for (let i = 0; i < text.length; i++) {
            const char = text[i]

            if (quote) {
                result += char
                if (char == '\\') { result += text[++i] || ''; continue }
                if (char == quote) quote = null
                continue
            }

            if (/\s/.test(char)) { space = true; continue }
            if (space && result != '') result += ' '
            space = false

            if (char == '"' || char == "'") quote = char
            result += char
        }

        return result
    },

}


export default ICSS
