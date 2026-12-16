import ICSS from "../enums/ICSS.js"
import ICombiner from "../enums/ICombiner.js"
import ISelector from "../enums/ISelector.js"
import Pseudo from "../queries/Pseudo.js"


/**
 * Selector Class
 * selector object for query selectors
 *
 * every selector has the same structure, a chain of compounds:
 *
 *   'nav > div.card:hover'
 *     type: 'ComplexSelector'
 *     compounds: [
 *       { combiner: null,            simpleSelectors: [ nav ] },
 *       { combiner: 'ChildSelector', simpleSelectors: [ div, .card ], pseudo: :hover },
 *     ]
 *
 * - `type`: SimpleSelector (1 simple selector), CompoundSelector (2+ simple
 *   selectors together) or ComplexSelector (2+ compounds with combiners)
 * - the styled element is always the last compound (`compounds.at(-1)`)
 * - pseudos (`:hover`, `::before`, `@click`) are in `pseudo` of their compound
 *   (a compound that starts with a pseudo, ex: `:root`, has it as simple selector)
 * - `inherited: true` marks simple selectors that came from the parent block (css nesting)
 */
 class Selector {

    /**
     * Selector constructor
     * @param {string} selector selector name
     * @param {object[]|null} compounds compounds already parsed (css nesting)
     * @returns Selector
     */
    constructor(selector, compounds = null) {
        if (compounds) {
            this.name = selector
            this.type = Selector.typeOf(compounds)
            this.compounds = compounds
            return this
        }

        this.selector = selector
        return this
    }

    /**
     * set selector property
     * @param {string} value new value
     */
    set selector(value) {
        this.name = value
        const compounds = this.__chain(value.trim())
        this.type = Selector.typeOf(compounds)
        this.compounds = compounds
    }

    /**
     * type of a selector by its compounds
     * @param {object[]} compounds
     * @returns {string}
     */
    static typeOf(compounds) {
        if (compounds.length > 1) return 'ComplexSelector'
        return (compounds[0]?.simpleSelectors.length || 0) > 1 ? 'CompoundSelector' : 'SimpleSelector'
    }

    /**
     * split the selector in compounds by combiners (not inside quotes, `(...)` or `[...]`)
     * @private
     * @param {string} value
     * @returns {object[]}
     */
    __chain(value) {
        const combinerOf = char => Object.keys(ICombiner).find(name => ICombiner[name] == char)
        const compounds = []
        let current = '', combiner = null, next = null, quote = null, depth = 0

        const push = () => {
            if (current.trim() == ICSS.EMPTY) return
            compounds.push(this.__compound(current.trim(), combiner))
            current = ''
        }

        for (let i = 0; i < value.length; i++) {
            const char = value[i]

            if (quote) {
                current += char
                if (char == '\\') { current += value[++i] || ''; continue }
                if (char == quote) quote = null
                continue
            }

            if (depth == 0) {
                const column = value.startsWith(ICombiner.ColumnCombiner, i)
                const explicit = column || ['>', '+', '~'].includes(char)

                if (/\s/.test(char) || explicit) {
                    if (current != '') { push(); next = null }
                    if (explicit) next = column ? 'ColumnCombiner' : combinerOf(char)
                    else if (next == null && compounds.length > 0) next = 'DescendantSelector'
                    if (column) i++
                    continue
                }
            }

            if (char == '"' || char == "'") quote = char
            if (char == '(' || char == '[') depth++
            if ((char == ')' || char == ']') && depth > 0) depth--

            // first char of a compound: its combiner is the last one found
            if (current == '') { combiner = next; next = null }
            current += char
        }

        push()
        return compounds
    }

    /**
     * split a compound in simple selectors and pseudos
     *   'div#app.card[data-x="a.b"]:hover' ->
     *     simpleSelectors: [div, #app, .card, [data-x="a.b"]], pseudo: :hover
     * @private
     * @param {string} value
     * @param {string|null} combiner
     * @returns {object}
     */
    __compound(value, combiner = null) {
        const compound = { combiner, simpleSelectors: [] }

        // keyframe selectors are one simple selector
        if (value == ISelector.FromKeyframeSelector || value == ISelector.ToKeyframeSelector || /^[-+]?(\d*\.)?\d+%$/.test(value)) {
            compound.simpleSelectors.push({ name: value, type: this.__simpleType(value) })
            return compound
        }

        // positions where a simple selector or a pseudo starts
        const parts = []
        let depth = 0, quote = null, pseudo = -1
        for (let i = 0; i < value.length; i++) {
            const char = value[i]
            if (quote) { if (char == '\\') i++; else if (char == quote) quote = null; continue }
            if (char == '\\') { i++; continue }
            if (char == '"' || char == "'") { quote = char; continue }
            if (depth > 0) {
                if (char == '(' || char == '[') depth++
                if (char == ')' || char == ']') depth--
                continue
            }

            const isPseudo = char == ICSS.PSEUDO.EVENT || (char == ICSS.PSEUDO.CLASS && value[i - 1] != ICSS.PSEUDO.CLASS)
            if (isPseudo && pseudo < 0 && i > 0) pseudo = i
            if (i == 0 || (pseudo < 0 && ['#', '.', '[', '&', '*'].includes(char)) || isPseudo) parts.push(i)
            if (char == '(' || char == '[') depth++
        }

        const pieces = parts.map((start, i) => value.slice(start, parts[i + 1]))
            .filter(piece => piece != ICSS.EMPTY)
        const simples = pseudo < 0 ? pieces : pieces.filter((_, i) => parts[i] < pseudo)
        const pseudos = pseudo < 0 ? [] : pieces.filter((_, i) => parts[i] >= pseudo)

        compound.simpleSelectors = simples.map(name => ({ name, type: this.__simpleType(name) }))
        if (pseudos.length > 0) {
            const list = pseudos.map(p => new Pseudo(p))
            compound.pseudo = list.length > 1 ? list : list[0]
        }

        return compound
    }

    /**
     * type of a simple selector, by its first character(s) (`::` before `:`)
     * @private
     * @param {string} value
     * @returns {string}
     */
    __simpleType(value) {
        const v = value.trim()
        if (v == ISelector.FromKeyframeSelector) return 'FromKeyframeSelector'
        if (v == ISelector.ToKeyframeSelector) return 'ToKeyframeSelector'
        if (/^[-+]?(\d*\.)?\d+%$/.test(v)) return 'PercentageSelector'

        const types = Object.entries(ISelector)
            .filter(([, char]) => typeof char == 'string' && char != ICSS.EMPTY)
            .filter(([, char]) => !/^[a-z]/.test(char) && char != ISelector.PercentageSelector)
            .sort(([, a], [, b]) => b.length - a.length)
        const found = types.find(([, char]) => v.startsWith(char))
        return found ? found[0] : 'HTMLSelector'
    }

    /**
     * selector of a nested block (css nesting), with the parent selector
     *   parent '.card', child '&:hover'  -> '.card:hover' (same compound)
     *   parent '.card', child '.title'   -> '.card .title' (descendant)
     *   parent '.card', child '> .icon'  -> '.card > .icon'
     *   parent '.card', child '.dark &'  -> '.dark .card'
     * simple selectors that came from the parent have `inherited: true`
     * @param {Selector} parent
     * @param {string} child
     * @returns {Selector}
     */
    static nest(parent, child) {
        const text = child.trim()
        const own = new Selector(text)
        const inherit = () => parent.compounds.map(c => ({
            ...c,
            simpleSelectors: c.simpleSelectors.map(s => ({ ...s, inherited: true })),
        }))
        const hasNesting = c => c.simpleSelectors.some(s => s.type == 'NestingSelector')

        // without `&`: the parent comes before (descendant or the written combiner)
        if (!own.compounds.some(hasNesting)) {
            const [ first, ...rest ] = own.compounds
            return new Selector(`${parent.name} ${text}`, [
                ...inherit(),
                { ...first, combiner: first.combiner || 'DescendantSelector' },
                ...rest,
            ])
        }

        // with `&`: each `&` becomes the parent compounds
        const compounds = own.compounds.flatMap(compound => {
            if (!hasNesting(compound)) return [ compound ]

            const chain = inherit()
            const first = chain[0], last = chain[chain.length - 1]
            first.combiner = compound.combiner

            last.simpleSelectors = [
                ...last.simpleSelectors,
                ...compound.simpleSelectors.filter(s => s.type != 'NestingSelector'),
            ]
            const pseudos = [ last.pseudo, compound.pseudo ].flat().filter(p => p)
            if (pseudos.length > 0) last.pseudo = pseudos.length > 1 ? pseudos : pseudos[0]

            return chain
        })

        const name = ICSS.SPLIT_SAFE(text, '&').join(parent.name)
        return new Selector(name, compounds)
    }
}


export default Selector
