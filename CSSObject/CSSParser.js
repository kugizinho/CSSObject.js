import StatmentsParser from "./parser/StatmentsParser.js"
import ReferencesParser from "./parser/ReferencesParser.js"
import BlocksParser from "./parser/BlocksParser.js"
import ParserBlock from "./parser/ParserBlock.js"
import ICSS from "./enums/ICSS.js"
import GroupRule from "./rules/groups/GroupRule.js"


/**
 * Parser CSS to CSSObject
 * @class CSS Parser
 */
class CSSParser extends ReferencesParser(StatmentsParser(BlocksParser(ParserBlock))) {

    /**
     * Initialize CSSParser
     * @param {string} style css text
     * @returns {CSSParser}
     */
    constructor(style = null) {
        super()
    
        if (style != null) this.parse(style)
        return this
    }

    /**
     * parser css
     * @method parser to parser css
     * @param {string} style_text css style text
     */
    parse(style) {
        this.comments = this.comment(style)
        this.css = this.clean(style)
        this.blocks = this.statments()
            .split(ICSS.BLOCK.END)
            .filter(i => i.trim() != "")
            .map(b => this.block(b))

        this.variables = this.variables(this.blocks, this.stats)
        this.references(style)
        return this
    }

    /**
     * clean code css
     * remove comments, breaklines and tabs
     * @returns string
     */
    clean(cssText) {
        let css = cssText.replace(/\/\*[\s\S]*?(\*\/|$)/g, ICSS.EMPTY)
        css = ICSS.REGEX_REPLACE(css, {'\n': '', '\r': '', '\t': '', '  ': ''})
        
        return css.trim()
    }
}


// groups read their body with the full parser (nested blocks and statments)
GroupRule.Parser = CSSParser


export default CSSParser
