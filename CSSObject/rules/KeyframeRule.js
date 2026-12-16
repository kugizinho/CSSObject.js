/**
 * Class KeyframeRule
 * `@keyframes name { from { ... } 50% { ... } to { ... } }`
 * @see https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@keyframes
 * @class KeyframeRule
 */
class KeyframeRule {

    /**
     * Initialize KeyframeRule
     * @param {string} prelude animation name
     * @param {{blocks: BlockRule[]}} content keyframe blocks read by the parser
     */
    constructor(prelude, { blocks = [] } = {}) {
        this.name = (prelude || '').trim()
        this.blocks = blocks
    }

}


export default KeyframeRule
