/**
 * Class Tokenizer
 * reads the css text once and keeps a tree, with the position of each item
 *
 *   new Tokenizer('.a { color: red; &:hover { color: blue } } @media print { .b {} }')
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
 * @class Tokenizer
 */
class Tokenizer {

    /**
     * Initialize Tokenizer
     * @param {string} css css text
     */
    constructor(css) {
        this.text = css || ''
        this.comments = []
        this.position = 0
        this.__lineStarts()
        this.nodes = this.__list(false)
    }

    /**
     * line of a position in the css text (binary search in the line starts)
     * @param {number} position
     * @returns {number}
     */
    lineOf(position) {
        const starts = this.starts
        let low = 0, high = starts.length - 1
        while (low < high) {
            const mid = (low + high + 1) >> 1
            if (starts[mid] <= position) low = mid
            else high = mid - 1
        }
        return low + 1
    }

    /**
     * start of each line, computed once
     * @private
     */
    __lineStarts() {
        this.starts = [0]
        for (let i = 0; i < this.text.length; i++) if (this.text[i] == '\n') this.starts.push(i + 1)
    }

    /**
     * read a comment at the current position (`/* ... *\/`), returns its node
     * @private
     * @returns {object}
     */
    __comment() {
        const text = this.text, start = this.position
        const close = text.indexOf('*/', start + 2)
        const end = close < 0 ? text.length : close + 2
        const node = { type: 'comment', index: this.comments.length, start, end, line: this.lineOf(start) }
        this.comments.push({ text: text.slice(start + 2, close < 0 ? text.length : close), start, end, line: this.lineOf(start) })
        this.position = end
        return node
    }

    /**
     * skip a string at the current position and return it
     * @private
     * @returns {string}
     */
    __string() {
        const text = this.text, quote = text[this.position], start = this.position
        this.position++
        while (this.position < text.length && text[this.position] != quote) this.position += text[this.position] == '\\' ? 2 : 1
        this.position = Math.min(this.position + 1, text.length)
        return text.slice(start, this.position)
    }

    /**
     * read text until a stop char at depth 0 (outside quotes and brackets)
     * comments inside are removed from the text (and kept in `comments`)
     * @private
     * @param {string[]} stops
     * @returns {string}
     */
    __until(stops) {
        const text = this.text
        let value = '', depth = 0
        while (this.position < text.length) {
            const char = text[this.position]
            if (text.startsWith('/*', this.position)) { this.__comment(); continue }
            if (char == '"' || char == "'") { value += this.__string(); continue }
            if (char == '\\') { value += char + (text[this.position + 1] || ''); this.position += 2; continue }
            if (char == '(' || char == '[') depth++
            if ((char == ')' || char == ']') && depth > 0) depth--
            if (depth == 0 && stops.includes(char)) break
            value += char
            this.position++
        }
        return value
    }

    /**
     * read the items of a block (or of the stylesheet) until `}`
     * @private
     * @param {boolean} inBlock
     * @returns {object[]}
     */
    __list(inBlock) {
        const text = this.text
        const nodes = []

        while (this.position < text.length) {
            const char = text[this.position]

            if (/\s/.test(char)) { this.position++; continue }
            if (text.startsWith('/*', this.position)) { nodes.push(this.__comment()); continue }
            if (char == '}') {
                this.position++
                if (inBlock) return nodes
                continue // stray `}`
            }

            const start = this.position

            // at-rule: `@name prelude;` or `@name prelude { ... }`
            if (char == '@') {
                this.position++
                const name = (text.slice(this.position).match(/^[\w-]*/) || [''])[0]
                this.position += name.length
                const prelude = this.__until(['{', ';', '}'])
                const stop = text[this.position]
                const node = { type: 'atrule', name, prelude, start, end: this.position, line: this.lineOf(start), children: null }
                if (stop == '{') { this.position++; node.children = this.__list(true) }
                else if (stop == ';') this.position++
                node.end = this.position
                nodes.push(node)
                continue
            }

            // rule (`prelude { ... }`) or declaration (`prop: value;`)
            const value = this.__until(['{', ';', '}'])
            const stop = text[this.position]
            if (stop == '{') {
                this.position++
                const node = { type: 'rule', prelude: value, start, end: this.position, line: this.lineOf(start), children: null }
                node.children = this.__list(true)
                node.end = this.position
                nodes.push(node)
                continue
            }

            // declaration ends at `;` (consumed) or before `}` / end of text
            const end = this.position
            if (stop == ';') this.position++
            nodes.push({ type: 'declaration', text: value, start, end, line: this.lineOf(start) })
        }

        return nodes
    }

}


export default Tokenizer
