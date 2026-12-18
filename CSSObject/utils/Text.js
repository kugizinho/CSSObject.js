/**
 * Class Text
 * text utilities used by the parser (splitSafe, normalize, brackets)
 * (they were in `ICSS` until 1.7.8, that is an enum of constants)
 * @class Text
 */
class Text {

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
    static splitSafe(text, separator) {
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
    }


    /**
     * Normalize spaces: break-lines, tabs and many spaces become one space,
     * except inside quotes
     * @param {string} text
     * @returns {string}
     */
    static normalize(text) {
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
    }


    /**
     * text inside each top-level brackets
     *   '(.card) to (.content)' -> ['.card', '.content']
     * @param {string} text
     * @returns {string[]}
     */
    static brackets(text) {
        const items = []
        let depth = 0, current = ''
        for (const char of text) {
            if (char == '(' && depth++ == 0) continue
            if (char == ')' && --depth == 0) { items.push(current.trim()); current = ''; continue }
            if (depth > 0) current += char
        }
        return items
    }

}


export default Text
