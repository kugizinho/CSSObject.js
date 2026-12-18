import Builder from "./Builder.js"
import References from "./References.js"


/**
 * Class Stylesheet
 * a parsed stylesheet:
 *   cssText, filename, comments, css, statements, blocks, variables
 * every item has a non-enumerable `references` (see `parser/References.js`)
 * `warnings` (non-enumerable): invalid parts that were skipped, ex: `{ line: 3, message: 'empty selector', query: '' }`
 * @class Stylesheet
 */
class Stylesheet {

    /**
     * Initialize Stylesheet
     * @param {string} cssText css text
     * @param {string|null} filename name of the file (`style.css`)
     * @param {{references?: boolean}} options `references: false` skips the references
     */
    constructor(cssText, filename = null, options = {}) {
        Object.defineProperty(this, 'options', {
            value: { references: true, ...options }, writable: true, configurable: true
        })

        this.parse(cssText, filename)
    }

    /**
     * parse a css text (can be called again, replaces the content)
     * @param {string} cssText css text
     * @param {string|null} filename name of the file
     * @returns {Stylesheet}
     */
    parse(cssText, filename = this.filename ?? null) {
        const built = new Builder(cssText)

        this.cssText = cssText
        this.filename = filename
        this.comments = built.comments
        this.css = built.css
        this.statements = built.statements
        this.blocks = built.blocks
        this.variables = built.variables

        // invalid parts that were skipped (not enumerable: keeps JSON output the same)
        Object.defineProperty(this, 'warnings', { value: built.warnings, writable: true, configurable: true })

        if (this.options.references) new References(this, built)
        return this
    }

    /**
     * base selector without trailing pseudos (`.btn:hover@click` -> `.btn`)
     * @param {string} selector
     * @returns {string}
     */
    baseSelector(selector) {
        return References.baseSelector(selector)
    }

}


export default Stylesheet
