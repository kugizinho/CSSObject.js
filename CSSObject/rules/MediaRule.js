import Rule from "./Rule.js"
import ICSS from "../enums/ICSS.js"
import IMedia from "../enums/IMedia.js"
import ConditionalGroupRule from "./groups/ConditionalGroupRule.js"
import QuerieRule from "./QuerieRule.js"


/**
 * Class MediaRule
 * @class MediaRule
 */
class MediaRule extends ConditionalGroupRule {

    /**
     * Initialize MediaRule
     * @param {string} query
     * @param {string} blocks
     * @returns {MediaRule}
     */
    constructor(query, blocks) {
        super()

        this.media = { query, blocks }
        return this
    }

    set media({query, blocks}) {
        this.querie = query
        this.blocks = ICSS.SPLIT_SAFE(blocks, ICSS.BLOCK.END)
            .map(b => this.block(b))
    }

    set querie(value) {
        this.query = value
        // `,` and `or` separate queries, `and` separates parts of a query
        this.queries = ICSS.SPLIT_SAFE(this.query, ICSS.COMMA)
            .flatMap(q => ICSS.SPLIT_SAFE(q, /^\s+or\s+/))
            .map(qrie => {
                let mediaQuerie = {rules: [], types: [], only: false, not: false}

                ICSS.SPLIT_SAFE(qrie, /^\s+and\s+/)
                    .map(i => i.trim()).filter(i => i != '')
                    .map(r => {
                        let rule = r.trim()

                        IMedia.ONLY_OR_NOT.map(operator => {
                            if (rule.startsWith(operator + ' ')) {
                                rule = rule.replace(operator, '').trim()
                                mediaQuerie[operator] = true
                            }
                        })

                        // feature: `(min-width: 400px)` or range `(width > 400px)`
                        if (rule.startsWith(ICSS.BRACKET.BEGIN)) {
                            mediaQuerie.rules.push(...this.feature(rule.replace(/^\(|\)$/g, '')))
                            return
                        }

                        if (IMedia.MEDIA_TYPES.includes(rule))
                            mediaQuerie.types.push(rule)
                })

                return new QuerieRule(mediaQuerie)
            })
    }

}


export default MediaRule
