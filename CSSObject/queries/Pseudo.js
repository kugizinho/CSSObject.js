import ICSS from "../enums/ICSS.js"
import IPseudo from "../enums/IPseudo.js"


/**
 * Pseudo Class
 * pseudo object for query selectors 
 */
 class Pseudo {

    /**
     * Pseudo constructor
     *   ':hover'        -> { name: ':hover', type: 'PseudoClass' }
     *   ':not(.a)'      -> { name: ':not', type: 'PseudoClass', value: '.a' }
     *   '::before'      -> { name: '::before', type: 'PseudoElement' }
     *   '@click'        -> { name: '@click', type: 'PseudoEvent' }
     * @param {string} pseudo pseudo name
     */
    constructor(pseudo) {
        this.name = pseudo

        // from the first `(` to the last `)` (ex: `:is(:not(.a))` -> `:not(.a)`)
        if (pseudo.includes(ICSS.BRACKET.BEGIN)) {
            this.value = pseudo.slice(pseudo.indexOf(ICSS.BRACKET.BEGIN) + 1, pseudo.lastIndexOf(ICSS.BRACKET.END))
            this.name = pseudo.replace(`(${this.value})`, '')
        }

        Object.entries(IPseudo).forEach(([type, char]) => {
            if (pseudo.substring(0, 2).replace(/[a-z]/, '') == char) this.type = type
        })
    }

}


export default Pseudo