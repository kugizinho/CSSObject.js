import ICSS from "../enums/ICSS.js"
import ICSSStatements from "../enums/ICSSStatements.js"
import CharsetRule from "../rules/CharsetRule.js"
import ImportRule from "../rules/ImportRule.js"
import NamespaceRule from "../rules/NamespaceRule.js"
import LayerRule from "../rules/LayerRule.js"
import MediaRule from "../rules/MediaRule.js"
import SupportsRule from "../rules/SupportsRule.js"
import ContainerRule from "../rules/ContainerRule.js"
import ScopeRule from "../rules/ScopeRule.js"
import StartingStyleRule from "../rules/StartingStyleRule.js"
import KeyframeRule from "../rules/KeyframeRule.js"
import FontfaceRule from "../rules/FontfaceRule.js"
import FontFeatureValuesRule from "../rules/FontFeatureValuesRule.js"
import FontPaletteValuesRule from "../rules/FontPaletteValuesRule.js"
import CounterStyleRule from "../rules/CounterStyleRule.js"
import PageRule from "../rules/PageRule.js"
import PropertyRule from "../rules/PropertyRule.js"
import PositionTryRule from "../rules/PositionTryRule.js"
import ViewTransitionRule from "../rules/ViewTransitionRule.js"
import ColorProfileRule from "../rules/ColorProfileRule.js"
import CustomMediaRule from "../rules/CustomMediaRule.js"
import AtFunctionRule from "../rules/AtFunctionRule.js"
import DocumentRule from "../rules/DocumentRule.js"



/** `KEY` (name after `@`) -> statement name (ex: `font-face` -> `FONTFACE`) */
const BY_KEY = new Map(Object.entries(ICSSStatements).map(([name, { KEY }]) => [KEY, name]))


/**
 * Class Statements
 * rule class of each statement (by `ICSSStatements` name)
 * every class is built with `(prelude, content)`, see `parser/Builder.js`
 * @class Statements
 */
class Statements {

    /** rule class of each statement */
    static RULES = {
        CHARSET: CharsetRule,
        IMPORT: ImportRule,
        NAMESPACE: NamespaceRule,
        LAYER: LayerRule,
        MEDIA: MediaRule,
        SUPPORTS: SupportsRule,
        CONTAINER: ContainerRule,
        SCOPE: ScopeRule,
        STARTING_STYLE: StartingStyleRule,
        KEYFRAME: KeyframeRule,
        FONTFACE: FontfaceRule,
        FONT_FEATURE_VALUES: FontFeatureValuesRule,
        FONT_PALETTE_VALUES: FontPaletteValuesRule,
        COUNTER_STYLE: CounterStyleRule,
        PAGE: PageRule,
        PROPERTY: PropertyRule,
        POSITION_TRY: PositionTryRule,
        VIEW_TRANSITION: ViewTransitionRule,
        COLOR_PROFILE: ColorProfileRule,
        CUSTOM_MEDIA: CustomMediaRule,
        FUNCTION: AtFunctionRule,
        DOCUMENT: DocumentRule,
    }

    /**
     * statement of an at-rule name (vendor prefix removed: `-webkit-keyframes` -> `keyframes`)
     * @param {string} name at-rule name, without `@`
     * @returns {{name: string, statement: object, Rule: class, vendor: string|null}|null}
     */
    static of(name) {
        const vendor = ICSS.VENDORS.find(v => name.startsWith(v)) || null
        const key = vendor ? name.slice(vendor.length) : name
        if (!BY_KEY.has(key)) return null

        const statement = BY_KEY.get(key)
        return { name: statement, statement: ICSSStatements[statement], Rule: Statements.RULES[statement], vendor }
    }

    /**
     * all statement lists, empty (`{ charsets: [], imports: [], ... }`)
     * @returns {object}
     */
    static empty() {
        return Object.fromEntries(Object.values(ICSSStatements).map(({ LIST }) => [LIST, []]))
    }

}


export default Statements
