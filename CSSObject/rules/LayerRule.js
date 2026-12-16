import GroupRule from "./groups/GroupRule.js"


/**
 * Class LayerRule
 * cascade layer (block or statement form)
 * `@layer base, theme;  |  @layer base { ... }`
 * @see https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@layer
 * @class LayerRule
 */
class LayerRule extends GroupRule {

    /**
     * read layer names
     * @param {string} prelude
     */
    header(prelude) {
        this.names = prelude.split(',').map(n => n.trim()).filter(n => n != '')
    }

}


export default LayerRule
