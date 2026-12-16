/**
 * @enum ISelector
 * Selector Types
 */
 const ISelector = {

    /** Universal Selector */
    UniversalSelector: "*",

    /** Tag Selector Type */
    HTMLSelector: "",

    /** ID Selector Type */
    IDSelector: "#",
    
    /** Class Selector Type */
    ClassSelector: ".",
    
    /** Attribute Selector Type */
    AttrSelector: "[",
    
    /** Pseudo-Class Selector Type */
    PseudoSelector: ":",
    
    /** Pseudo-Element Selector Type */
    PseudoElementSelector: "::",

    /** Percentage Selector Type (Keyframe) */
    PercentageSelector: "%",

    /** Nesting Selector (`&`, css nesting) */
    NestingSelector: "&",

    /** From Keyframe Selector Type */
    FromKeyframeSelector: "from",

    /** To Keyframe Selector Type */
    ToKeyframeSelector: "to",

    /** a selector with only one simple selector (ex: `.card`, `.card:hover`) */
    SimpleSelector: null,

    /** two or more simple selectors together (ex: `div.card`), see `simpleSelectors` */
    CompoundSelector: null,

    /** compounds separated by combiners (ex: `nav > .card`), see `compounds` */
    ComplexSelector: null,

}


export default ISelector
