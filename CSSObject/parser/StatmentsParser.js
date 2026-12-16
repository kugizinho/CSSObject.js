import ICSS from "../enums/ICSS.js"
import ICSSStatments from "../enums/ICSSStatments.js"
import IStatmentType from "../enums/IStatmentType.js"
import ImportRule from "../rules/ImportRule.js"
import FontfaceRule from "../rules/FontfaceRule.js"
import KeyframeRule from "../rules/KeyframeRule.js"
import MediaRule from "../rules/MediaRule.js"
import CharsetRule from "../rules/CharsetRule.js"
import NamespaceRule from "../rules/NamespaceRule.js"
import CustomMediaRule from "../rules/CustomMediaRule.js"
import LayerRule from "../rules/LayerRule.js"
import ScopeRule from "../rules/ScopeRule.js"
import StartingStyleRule from "../rules/StartingStyleRule.js"
import SupportsRule from "../rules/SupportsRule.js"
import ContainerRule from "../rules/ContainerRule.js"
import DocumentRule from "../rules/DocumentRule.js"
import PropertyRule from "../rules/PropertyRule.js"
import CounterStyleRule from "../rules/CounterStyleRule.js"
import PageRule from "../rules/PageRule.js"
import FontPaletteValuesRule from "../rules/FontPaletteValuesRule.js"
import PositionTryRule from "../rules/PositionTryRule.js"
import ViewTransitionRule from "../rules/ViewTransitionRule.js"
import ColorProfileRule from "../rules/ColorProfileRule.js"
import AtFunctionRule from "../rules/AtFunctionRule.js"
import FontFeatureValuesRule from "../rules/FontFeatureValuesRule.js"


/**
 * rule class of each statment (by `ICSSStatments` name)
 * statments not here are read by a parser method (ex: MEDIA -> `media()`)
 */
const STATMENT_RULES = {
    NAMESPACE: NamespaceRule,
    CUSTOM_MEDIA: CustomMediaRule,
    LAYER: LayerRule,
    SCOPE: ScopeRule,
    STARTING_STYLE: StartingStyleRule,
    SUPPORTS: SupportsRule,
    CONTAINER: ContainerRule,
    DOCUMENT: DocumentRule,
    PROPERTY: PropertyRule,
    COUNTER_STYLE: CounterStyleRule,
    PAGE: PageRule,
    FONT_PALETTE_VALUES: FontPaletteValuesRule,
    POSITION_TRY: PositionTryRule,
    VIEW_TRANSITION: ViewTransitionRule,
    COLOR_PROFILE: ColorProfileRule,
    FUNCTION: AtFunctionRule,
    FONT_FEATURE_VALUES: FontFeatureValuesRule,
}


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

            // strings: braces and `@` inside them are just text
            if (char == '"' || char == "'") {
                const end = this.__stringEnd(css, i)
                rest += css.slice(i, end + 1)
                i = end + 1
                continue
            }

            if (char == ICSS.BLOCK.BEGIN) depth++
            if (char == ICSS.BLOCK.END) depth--

            const stat = depth == 0 && char == ICSS.AT && this.__statmentAt(css, i)
            if (!stat) { rest += char; i++; continue }

            const [ key, { KEY, LIST }, vendor ] = stat
            const DELIMITER = this.__statmentDelimiter(css, i, stat[1])
            const end = this.__statmentEnd(css, i, DELIMITER)
            const start = i + 1 + vendor.length + KEY.length // after `@-webkit-keyframes`
            const count = this.stats[LIST].length

            // statments with a rule class: `new Rule(prelude, body)`
            if (STATMENT_RULES[key] && !this[key.toLowerCase()]) {
                const open = this.__indexOutside(css, ICSS.BLOCK.BEGIN, i)
                const isBlock = DELIMITER != ICSS.SEMICOLON && open >= 0 && open < end
                const prelude = css.slice(start, isBlock ? open : end).trim()
                const body = isBlock ? css.slice(open + 1, end - 1) : null
                this.stats[LIST].push(new STATMENT_RULES[key](prelude, body))
                this.__vendor(LIST, count, vendor)
                i = end + (DELIMITER == ICSS.SEMICOLON ? 1 : 0)
                continue
            }

            let body = css.slice(start, end).trim()

            if (DELIMITER != ICSS.SEMICOLON) {
                body = body.replace(/\}$/, '').trim() // statment close
                if (DELIMITER == ICSS.BLOCK.DOUBLE_END)
                    body = body.replace(/\}$/, '').trim() // last inner block close
            }

            this[key.toLowerCase()].call(this, body)
            this.__vendor(LIST, count, vendor)
            i = end + (DELIMITER == ICSS.SEMICOLON ? 1 : 0)
        }

        this.css = rest
        return this.css
    }

    /**
     * delimiter of the statment at position (`@layer a;` or `@layer a { }`)
     * @private
     */
    __statmentDelimiter(css, index, { DELIMITER, FORMS = [] }) {
        if (!FORMS.includes(IStatmentType.STATMENT)) return DELIMITER
        const open = this.__indexOutside(css, ICSS.BLOCK.BEGIN, index)
        const semicolon = this.__indexOutside(css, ICSS.SEMICOLON, index)
        return semicolon >= 0 && (open < 0 || semicolon < open) ? ICSS.SEMICOLON : DELIMITER
    }

    /**
     * get the statment that starts at position
     * @private
     */
    __statmentAt(css, index) {
        // vendor prefix: `@-webkit-keyframes` is read as `@keyframes`
        const vendor = ICSS.VENDORS.find(v => css.startsWith(v, index + 1)) || ICSS.EMPTY
        const from = index + 1 + vendor.length

        const found = this.supportedStatments().find(([, stat]) =>
            css.startsWith(stat.KEY, from) &&
            !/[a-z0-9-]/i.test(css[from + stat.KEY.length] || ''))
        return found ? [ ...found, vendor ] : null
    }

    /**
     * set the vendor prefix (ex: `-webkit-`) of the statments added to a list
     * @private
     */
    __vendor(list, from, vendor) {
        if (vendor == ICSS.EMPTY) return
        this.stats[list].slice(from).forEach(statment => statment.vendor = vendor)
    }

    /**
     * get the end position of the statment that starts at position
     * @private
     */
    __statmentEnd(css, index, delimiter) {
        let depth = 0
        for (let i = index; i < css.length; i++) {
            if (css[i] == '"' || css[i] == "'") { i = this.__stringEnd(css, i); continue }
            if (delimiter == ICSS.SEMICOLON) {
                if (css[i] == ICSS.SEMICOLON) return i
                continue
            }
            if (css[i] == ICSS.BLOCK.BEGIN) depth++
            if (css[i] == ICSS.BLOCK.END && --depth == 0) return i + 1
        }
        return css.length
    }

    /**
     * index of a character outside strings (`-1` if not found)
     * @private
     */
    __indexOutside(css, char, index) {
        for (let i = index; i < css.length; i++) {
            if (css[i] == '"' || css[i] == "'") { i = this.__stringEnd(css, i); continue }
            if (css[i] == char) return i
        }
        return -1
    }

    /**
     * end position of the string that starts at position (the closing quote)
     * @private
     */
    __stringEnd(css, index) {
        const quote = css[index]
        let i = index + 1
        while (i < css.length && css[i] != quote) i += css[i] == '\\' ? 2 : 1
        return Math.min(i, css.length - 1)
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
        // `url("a.css") layer(base) supports(display: grid) screen and (orientation: landscape)`
        let [ url, ...rest ] = ICSS.SPLIT_SAFE(block, ' ').filter(t => t.trim() != ICSS.EMPTY)
        let extras = {}

        rest = rest.filter(token => {
            if (/^layer(\(|$)/.test(token)) {
                extras.layer = token.includes(ICSS.BRACKET.BEGIN) ? token.slice(6, -1).trim() : true
                return false
            }
            if (token.startsWith('supports(')) {
                extras.supports = token.slice(9, -1).trim()
                return false
            }
            return true
        })

        const where = rest.join(' ').trim()
        this.stats.imports.push(new ImportRule(url, where != ICSS.EMPTY ? where : null, extras))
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
            .map(([, stat]) => this.statments[stat.LIST] = [])
    }

    /**
     * statments of `ICSSStatments` that the parser reads: with a rule class
     * or a parser method (ex: MEDIA -> `media()`)
     * @returns {Array<[string, object]>}
     */
    supportedStatments() {
        return Object.entries(ICSSStatments)
            .filter(([stat]) => STATMENT_RULES[stat] || typeof this[stat.toLowerCase()] == 'function')
    }

}


export default StatmentsParser
