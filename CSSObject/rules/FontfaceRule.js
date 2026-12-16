import DescriptorsRule from "./groups/DescriptorsRule.js"


/**
 * Class FontfaceRule
 * `@font-face { font-family: Name; src: url(font.woff2); }`
 * @see https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@font-face
 * @class FontfaceRule
 */
class FontfaceRule extends DescriptorsRule {

    /**
     * the name is the `font-family` descriptor (`null` without it)
     */
    header() {
        const family = this.rules.find(r => r.prop == 'font-family')
        this.name = family ? family.value : null
    }

}


export default FontfaceRule
