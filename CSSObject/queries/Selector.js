import ICSS from "../enums/ICSS.js"
import ICombiner from "../enums/ICombiner.js"
import ISelector from "../enums/ISelector.js"
import Pseudo from "../queries/Pseudo.js"


/**
 * Selector Class
 * selector object for query selectors
 */
 class Selector {

    /**
     * Selector constructor
     * @param {string} selector selector name
     * @returns Selector
     */
    constructor(selector) {
        this.selector = selector
    
        return this
    }

    /**
     * get selector type
     * @param {string} value
     */
    type(value) {
        const v = value.trim()
        if (v == ISelector.FromKeyframeSelector) return this.type = 'FromKeyframeSelector'
        if (v == ISelector.ToKeyframeSelector) return this.type = 'ToKeyframeSelector'
        if (/^[-+]?(\d*\.)?\d+%$/.test(v)) return this.type = 'PercentageSelector'

        // by the first character(s): `::` before `:`
        const types = Object.entries(ISelector)
            .filter(([, char]) => char != ICSS.EMPTY && !/^[a-z]/.test(char) && char != ISelector.PercentageSelector)
            .sort(([, a], [, b]) => b.length - a.length)
        const found = types.find(([, char]) => v.startsWith(char))
        this.type = found ? found[0] : 'HTMLSelector'
    }

    /**
     * get selector combiners
     * @param {string} value
     */
    combiner(value) {
        this.hasCombiner = false
        // split safe: combiners inside `[...]`, `(...)` or quotes are not combiners
        // (ex: `[title="a b"]`, `:nth-child(2n+1)`, `:is(.a ~ .b)`)
        Object.entries(ICombiner).map(([combiner, char]) => {
            const selectors = ICSS.SPLIT_SAFE(value, char).map(s => s.trim()).filter(s => s != ICSS.EMPTY)
            if (selectors.length > 1) {
                this.hasCombiner = true
                this.combiner = combiner
                this.selectors = selectors.map(s => new Selector(s))
            }
        })
    }

    /**
     * get selector pseudo
     * @param {string} value
     */
    pseudo(value) {
        // pseudos start at the first `:` or `@` outside `[...]`, `(...)` and quotes
        const starts = []
        let depth = 0, quote = null
        for (let i = 0; i < value.length; i++) {
            const char = value[i]
            if (quote) { if (char == quote) quote = null; continue }
            if (char == '"' || char == "'") { quote = char; continue }
            if (char == '(' || char == '[') depth++
            if (char == ')' || char == ']') depth--
            if (depth > 0) continue
            if (char == ICSS.PSEUDO.EVENT) starts.push(i)
            if (char == ICSS.PSEUDO.CLASS && value[i - 1] != ICSS.PSEUDO.CLASS) starts.push(i)
        }

        // a selector that is a pseudo (ex: `:root`) keeps its first pseudo as name
        const own = starts[0] == 0 ? starts.slice(1) : starts
        const pseudos = own.map((start, i) => new Pseudo(value.slice(start, own[i + 1])))
        if (pseudos.length > 0) this.pseudo = pseudos.length > 1 ? pseudos : pseudos[0]
    }

    /**
     * set selector property
     * @param {string} value new value
     */
    set selector(value) {
        this.name = value
        this.type(value)
        this.combiner(value)
        if (!this.hasCombiner) this.pseudo(value)
    }
}


export default Selector
