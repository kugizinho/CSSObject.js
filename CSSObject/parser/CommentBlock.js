/**
 * Class CommentBlock
 * a comment (`/* text *\/`)
 * @class CommentBlock
 */
class CommentBlock {

    /**
     * Initialize CommentBlock
     * @param {string} text text inside `/*` and `*\/`
     * @param {number|number[]} line line (or lines, of a multiline comment)
     * @param {number[]|null} offset position [start, end] in the css text
     */
    constructor(text, line, offset = null) {
        this.line = line
        this.text = text
        this.comment = text.split('\n')
            .map(l => l.replace(/^\s*\*?/, '').trim())
            .filter(l => l != '')
            .join(' ')

        // position in the original css text (not enumerable: keeps JSON output)
        Object.defineProperty(this, 'offset', { value: offset, writable: true })
    }

    toString() {
        return `/*${this.text.replaceAll('\n', '')}*/`
    }

}


export default CommentBlock
