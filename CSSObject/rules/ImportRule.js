import ICSS from "../enums/ICSS.js"
import Rule from "./Rule.js"
import StatmentRule from "./groups/StatmentRule.js"


/**
 * Class ImportRule
 * @class ImportRule
 */
class ImportRule extends StatmentRule {

    /**
     * Initialize ImportRule
     * @param {string} url
     * @param {string} where
     * @returns {ImportRule}
     */
    constructor(url, where = null, { layer = null, supports = null } = {}) {
        super()
        this.import = { url, where }
        if (layer != null) this.layer = layer
        if (supports != null) this.supports = supports

        return this
    }

    set import({url, where}) {
        this.url = url
        if (where != null) {
            this.where = []
            ICSS.SPLIT_SAFE(where, ICSS.COMMA)
                .forEach(w => ICSS.SPLIT_SAFE(w, /^\s+and\s+/)
                    .map(i => i.trim()).filter(i => i != ICSS.EMPTY)
                    .forEach(wh => {
                        if (wh.startsWith(ICSS.BRACKET.BEGIN) && wh.includes(ICSS.DOTS)) {
                            let [ prop, ...value ] = wh.replace(/^\(|\)$/g, ICSS.EMPTY).split(ICSS.DOTS)
                            this.where.push(new Rule(prop.trim(), value.join(ICSS.DOTS).trim()))
                        } else { this.where.push(wh) }
                    }))
        }
    }

}


export default ImportRule
