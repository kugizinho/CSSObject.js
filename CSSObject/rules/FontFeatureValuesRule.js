import DescriptorsRule from "./groups/DescriptorsRule.js"


/**
 * Class FontFeatureValuesRule
 * feature values of fonts (nested at-rules: `@styleset`, `@swash`...)
 * `@font-feature-values Font One { @styleset { nice-style: 12; } }`
 * @see https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@font-feature-values
 * @class FontFeatureValuesRule
 */
class FontFeatureValuesRule extends DescriptorsRule {

    /**
     * read font families
     * @param {string} prelude
     */
    header(prelude) {
        this.families = prelude.split(',').map(f => f.trim().replace(/^["']|["']$/g, '')).filter(f => f != '')
    }

}


export default FontFeatureValuesRule
