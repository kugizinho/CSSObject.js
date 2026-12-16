import ICSS from "../enums/ICSS.js"


/**
 * Class CommentBlock
 * @class CommentBlock
 */
class CommentBlock {

    /**
     * Initialize CommentBlock
     * @param {string} block
     */
    constructor(block, line, offset = null) {
        this.block = {block, line}

        // position [start, end] in the original css text (used by references)
        Object.defineProperty(this, 'offset', { value: offset, writable: true })

        return this
    }

    /**
     * set text comment
     * @param {string} value
     */
    set block({block, line}) {
        this.line = line
        this.text = block
        this.comment = this.text.split(ICSS.BREAK_LINE)
            .map(l => l.replace(/^\s*\*?/, ICSS.EMPTY).trim())
            .filter(l => l != ICSS.EMPTY)
            .join(' ')
    }

    /**
     * get comment line with delimeters
     * @returns string
     */
    toString() {
        let comment = this.text.replaceAll(ICSS.BREAK_LINE, ICSS.EMPTY)
        return `${ICSS.COMMENT.BEGIN + comment + ICSS.COMMENT.END}`
    }

}


export default CommentBlock