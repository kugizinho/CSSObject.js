/**
 * Class BlockRule
 * a block (`query { rules }`)
 * with css nesting it can have `nesting`, `children`, `blocks`, `statements`
 * (parent) or `nested` (inside another block), set by the parser
 * @class BlockRule
 */
class BlockRule {

    /**
     * Initialize BlockRule
     * @param {{query: string, selectors: Selector[], rules: Rule[]}} block
     */
    constructor({ query, selectors, rules }) {
        this.query = query
        this.selectors = selectors
        this.rules = rules
    }

}


export default BlockRule
