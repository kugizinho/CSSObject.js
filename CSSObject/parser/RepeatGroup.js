/**
 * Class RepeatGroup
 * one instance for each selector, shared by all blocks with it
 * (no copy of the list in each block: 10 000 `.x` blocks -> one list, not 10 000)
 *
 *   '.btn' -> { selector: '.btn', blocks: [.btn, .btn, ...], pseudos: [.btn:hover, .btn@click, ...] }
 *
 * `block.references.groups` -> groups of the block selectors
 * `repeated`, `base` and `pseudos` of the block are read from the groups (when accessed)
 * @class RepeatGroup
 */
class RepeatGroup {

    /**
     * Initialize RepeatGroup
     * @param {string} selector
     */
    constructor(selector) {
        this.selector = selector
        /** blocks with the selector (document order) */
        this.blocks = []
        /** blocks of the selector with pseudo (`.btn` -> `.btn:hover`, `.btn@click`) */
        this.pseudos = []
    }

}


export default RepeatGroup
