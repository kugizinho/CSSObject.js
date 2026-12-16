import ICSS from "../enums/ICSS.js"
import ICSSStatments from "../enums/ICSSStatments.js"
import ImportRule from "../rules/ImportRule.js"
import FontfaceRule from "../rules/FontfaceRule.js"
import KeyframeRule from "../rules/KeyframeRule.js"
import MediaRule from "../rules/MediaRule.js"
import CharsetRule from "../rules/CharsetRule.js"


/**
 * Class StatmentsParser to CSSParser
 * @class StatmentsParser
 */
const StatmentsParser = (Base) => class extends Base {

    /**
     * get css statments
     * @returns string
     */
     statments() {
        this.stats = {}
        let css = this.css, rest = '', i = 0, depth = 0

        // scan the css counting braces, so `@` inside blocks (like pseudo
        // events `.btn@click`) and spaced braces (`} }`) don't break statments
        while (i < css.length) {
            const char = css[i]
            if (char == ICSS.BLOCK.BEGIN) depth++
            if (char == ICSS.BLOCK.END) depth--

            const stat = depth == 0 && char == ICSS.AT && this.__statmentAt(css, i)
            if (!stat) { rest += char; i++; continue }

            const [ key, { KEY, DELIMITER } ] = stat
            const end = this.__statmentEnd(css, i, DELIMITER)
            let body = css.slice(i + 1 + KEY.length, end).trim()

            if (DELIMITER != ICSS.SEMICOLON) {
                body = body.replace(/\}$/, '').trim() // statment close
                if (DELIMITER == ICSS.BLOCK.DOUBLE_END)
                    body = body.replace(/\}$/, '').trim() // last inner block close
            }

            this[key.toLowerCase()].call(this, body)
            i = end + (DELIMITER == ICSS.SEMICOLON ? 1 : 0)
        }

        this.css = rest
        return this.css
    }

    /**
     * get the statment that starts at position
     * @private
     */
    __statmentAt(css, index) {
        return this.supportedStatments().find(([, stat]) =>
            css.startsWith(stat.KEY, index + 1) &&
            !/[a-z0-9-]/i.test(css[index + 1 + stat.KEY.length] || ''))
    }

    /**
     * get the end position of the statment that starts at position
     * @private
     */
    __statmentEnd(css, index, delimiter) {
        if (delimiter == ICSS.SEMICOLON) {
            const end = css.indexOf(ICSS.SEMICOLON, index)
            return end < 0 ? css.length : end
        }

        let depth = 0
        for (let i = index; i < css.length; i++) {
            if (css[i] == ICSS.BLOCK.BEGIN) depth++
            if (css[i] == ICSS.BLOCK.END && --depth == 0) return i + 1
        }
        return css.length
    }

    /**
     * get statment block
     * @param {string} blck
     */
    charset(blck) {
        let type = blck.replaceAll('"', '')
        this.stats.charsets.push(new CharsetRule(type))
    }

    /**
     * get stament block
     * @param {string} block
     */
    import(block) {
        let [ url, where ] = block
            .replace(' ', '|').split('|').map(i => i.trim())

        this.stats.imports.push(new ImportRule(url, where))
    }
    
    /**
     * get stament block
     * @param {string} block 
     */
    fontface(block) {
        let rules = block
            .split(ICSS.BLOCK.BEGIN).pop().trim()
        
        this.stats.fontfaces.push(new FontfaceRule(rules))
    }
    
    /**
     * get stament block
     * @param {string} block 
     */
    keyframe(block) {
        let [ name, blocks ] = block
            .replace(ICSS.BLOCK.BEGIN, '|').split('|').map(i => i.trim())

        this.stats.keyframes.push(new KeyframeRule(name, blocks))
    }
    
    /**
     * get stament block
     * @param {string} block 
     */
    media(block) {
        let [ query, blocks ] = block
            .replace(ICSS.BLOCK.BEGIN, '|').split('|')
            .map(i => i.trim())

        this.stats.medias.push(new MediaRule(query, blocks))
    }

    /**
     * get statments
     * @property statments
     * @return {object}
     */
     get stats() {
        return this.statments
    }

    /**
     * set statments
     * @property staments
     * @param {object} value
     */
    set stats(value) {
        this.statments = value
        this.supportedStatments()
            .map(([stat]) => this.statments[`${stat.toLowerCase()}s`] = [])
    }

    /**
     * statments of `ICSSStatments` that have a parser method (ex: MEDIA -> `media()`)
     * @returns {Array<[string, object]>}
     */
    supportedStatments() {
        return Object.entries(ICSSStatments)
            .filter(([stat]) => typeof this[stat.toLowerCase()] == 'function')
    }

}


export default StatmentsParser
