/**
 * Tokenizer
 * reads the css text once and returns a tree, with the position of each item
 *
 *   tokenize('.a { color: red; &:hover { color: blue } } @media print { .b {} }')
 *   {
 *     comments: [ { text, start, end, line } ],
 *     nodes: [
 *       { type: 'rule', prelude: '.a ', start, end, line, children: [
 *           { type: 'declaration', text: ' color: red', start, end, line },
 *           { type: 'rule', prelude: '&:hover ', ..., children: [...] },
 *       ] },
 *       { type: 'atrule', name: 'media', prelude: ' print ', ..., children: [...] },
 *     ]
 *   }
 *
 * - `prelude` and `text` come without comments
 * - quotes, escapes, brackets `( )` and `[ ]` are respected: `;` `{` `}` inside them are text
 * - an at-rule without block (`@import ...;`) has `children: null`
 * - comments between items are also in `children` (type `comment`, with its `index`)
 */


/** line of each position: start of each line computed once + binary search */
const lines = (text) => {
    const starts = [0]
    for (let i = 0; i < text.length; i++) if (text[i] == '\n') starts.push(i + 1)

    return position => {
        let low = 0, high = starts.length - 1
        while (low < high) {
            const mid = (low + high + 1) >> 1
            if (starts[mid] <= position) low = mid
            else high = mid - 1
        }
        return low + 1
    }
}


/**
 * tokenize a css text
 * @param {string} css
 * @returns {{comments: object[], nodes: object[]}}
 */
export const tokenize = (css) => {
    const text = css || ''
    const lineOf = lines(text)
    const comments = []
    let i = 0

    /** read a comment at position `i` (`/* ... *\/`), returns its node */
    const comment = () => {
        const start = i
        const close = text.indexOf('*/', i + 2)
        const end = close < 0 ? text.length : close + 2
        const node = { type: 'comment', index: comments.length, start, end, line: lineOf(start) }
        comments.push({ text: text.slice(start + 2, close < 0 ? text.length : close), start, end, line: lineOf(start) })
        i = end
        return node
    }

    /** skip a string at position `i` and return it */
    const string = () => {
        const quote = text[i], start = i
        i++
        while (i < text.length && text[i] != quote) i += text[i] == '\\' ? 2 : 1
        i = Math.min(i + 1, text.length)
        return text.slice(start, i)
    }

    /**
     * read text until a stop char at depth 0 (outside quotes and brackets)
     * comments inside are removed from the text (and kept in `comments`)
     */
    const until = (stops) => {
        let value = '', depth = 0
        while (i < text.length) {
            const char = text[i]
            if (text.startsWith('/*', i)) { comment(); continue }
            if (char == '"' || char == "'") { value += string(); continue }
            if (char == '\\') { value += char + (text[i + 1] || ''); i += 2; continue }
            if (char == '(' || char == '[') depth++
            if ((char == ')' || char == ']') && depth > 0) depth--
            if (depth == 0 && stops.includes(char)) break
            value += char
            i++
        }
        return value
    }

    /** read the items of a block (or of the stylesheet) until `}` */
    const list = (inBlock) => {
        const nodes = []

        while (i < text.length) {
            const char = text[i]

            if (/\s/.test(char)) { i++; continue }
            if (text.startsWith('/*', i)) { nodes.push(comment()); continue }
            if (char == '}') {
                if (inBlock) { i++; return nodes }
                i++ // stray `}`
                continue
            }

            const start = i

            // at-rule: `@name prelude;` or `@name prelude { ... }`
            if (char == '@') {
                i++
                const name = (text.slice(i).match(/^[\w-]*/) || [''])[0]
                i += name.length
                const prelude = until(['{', ';', '}'])
                const stop = text[i]
                const node = { type: 'atrule', name, prelude, start, end: i, line: lineOf(start), children: null }
                if (stop == '{') { i++; node.children = list(true) }
                else if (stop == ';') i++
                node.end = i
                nodes.push(node)
                continue
            }

            // rule (`prelude { ... }`) or declaration (`prop: value;`)
            const value = until(['{', ';', '}'])
            const stop = text[i]
            if (stop == '{') {
                i++
                const node = { type: 'rule', prelude: value, start, end: i, line: lineOf(start), children: null }
                node.children = list(true)
                node.end = i
                nodes.push(node)
                continue
            }

            // declaration ends at `;` (consumed) or before `}` / end of text
            const end = i
            if (stop == ';') i++
            nodes.push({ type: 'declaration', text: value, start, end, line: lineOf(start) })
        }

        return nodes
    }

    const nodes = list(false)
    return { comments, nodes, lineOf }
}


export default tokenize
