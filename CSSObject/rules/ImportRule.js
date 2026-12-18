import Rule from "./Rule.js"
import StatementRule from "./groups/StatementRule.js"
import Text from "../utils/Text.js"


/**
 * Class ImportRule
 * `@import url("a.css") layer(base) supports(display: grid) screen and (orientation: landscape);`
 * @see https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@import
 * @class ImportRule
 */
class ImportRule extends StatementRule {

    /**
     * read url, layer, supports and media query (`where`)
     * @param {string} prelude
     */
    header(prelude) {
        const [ url, ...tokens ] = Text.splitSafe(prelude, ' ').filter(t => t.trim() != '')
        let layer = null, supports = null

        const rest = tokens.filter(token => {
            if (/^layer(\(|$)/.test(token)) {
                layer = token.includes('(') ? token.slice(6, -1).trim() : true
                return false
            }
            if (token.startsWith('supports(')) {
                supports = token.slice(9, -1).trim()
                return false
            }
            return true
        })

        const where = rest.join(' ').trim()
        this.url = url
        if (where != '') this.where = this.__where(where)
        if (layer != null) this.layer = layer
        if (supports != null) this.supports = supports
    }

    /**
     * media query of the import: features become rules
     * @private
     * @param {string} where
     * @returns {Array<string|Rule>}
     */
    __where(where) {
        return Text.splitSafe(where, ',')
            .flatMap(query => Text.splitSafe(query, /^\s+and\s+/))
            .map(part => part.trim()).filter(part => part != '')
            .map(part => {
                if (!part.startsWith('(') || !part.includes(':')) return part
                const [ prop, ...value ] = part.replace(/^\(|\)$/g, '').split(':')
                return new Rule(prop.trim(), value.join(':').trim())
            })
    }

}


export default ImportRule
