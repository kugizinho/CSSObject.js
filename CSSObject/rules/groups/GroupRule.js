import ICSS from "../../enums/ICSS.js"
import ParserBlock from "../../parser/ParserBlock.js"
import BlocksParser from "../../parser/BlocksParser.js"


/**
 * Base-class GroupRule
 * at-rules with rule blocks inside (ex: `@layer base { .a { ... } }`)
 * @class GroupRule
 */
class GroupRule extends BlocksParser(ParserBlock) {

    /**
     * Initialize GroupRule
     * @param {string|null} prelude text between `@name` and `{`
     * @param {string|null} body text inside `{ }` (`null` to statment form)
     */
    constructor(prelude = null, body = null) {
        super()

        if (prelude == null && body == null) return this
        this.header((prelude || ICSS.EMPTY).trim())
        this.body(body)
        return this
    }

    /**
     * read the group prelude (override it in the group class)
     * @param {string} prelude
     */
    header(prelude) {}

    /**
     * read the blocks (and nested statments) inside the group
     * @param {string|null} body
     */
    body(body) {
        this.blocks = []
        if (body == null || body.trim() == ICSS.EMPTY) return

        // the full parser reads nested blocks and statments (ex: `@media` inside `@supports`)
        const Parser = GroupRule.Parser
        if (!Parser) {
            this.blocks = ICSS.SPLIT_SAFE(body, ICSS.BLOCK.END)
                .filter(b => b.trim() != ICSS.EMPTY)
                .map(b => this.block(b))
            return
        }

        const group = new Parser(body)
        this.blocks = group.blocks

        const statments = Object.keys(group.statments)
            .filter(list => group.statments[list].length > 0)
        if (statments.length > 0)
            this.statments = Object.fromEntries(statments.map(list => [list, group.statments[list]]))
    }

    /**
     * text inside each top-level brackets (`(.card) to (.content)` -> ['.card', '.content'])
     * @param {string} text
     * @returns {string[]}
     */
    brackets(text) {
        const items = []
        let depth = 0, current = ICSS.EMPTY
        for (const char of text) {
            if (char == ICSS.BRACKET.BEGIN && depth++ == 0) continue
            if (char == ICSS.BRACKET.END && --depth == 0) { items.push(current.trim()); current = ICSS.EMPTY; continue }
            if (depth > 0) current += char
        }
        return items
    }

}

/**
 * parser used to read the group body (set by `CSSParser`, avoids circular imports)
 * @type {class|null}
 */
GroupRule.Parser = null


export default GroupRule
