/**
 * Base-class GroupRule
 * at-rules with rule blocks inside (ex: `@layer base { .a { ... } }`)
 * the parser reads the body and gives the blocks and nested statements
 * @class GroupRule
 */
class GroupRule {

    /**
     * Initialize GroupRule
     * @param {string|null} prelude text between `@name` and `{`
     * @param {{blocks: BlockRule[], statements: object}} content body read by the parser
     */
    constructor(prelude = null, { blocks = [], statements = {} } = {}) {
        this.header((prelude || '').trim())
        this.blocks = blocks

        // nested statements (ex: `@media` inside `@supports`), only lists with items
        const lists = Object.keys(statements).filter(list => statements[list].length > 0)
        if (lists.length > 0)
            this.statements = Object.fromEntries(lists.map(list => [list, statements[list]]))
    }

    /**
     * read the group prelude (override it in the group class)
     * @param {string} prelude
     */
    header(prelude) {}

}


export default GroupRule
