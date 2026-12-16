/**
 * @enum IStatementType
 * Types of CSS at-rules (statements), by what they contain
 * @see https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Syntax/At-rules
 */
const IStatementType = {

    /** ends with `;` (ex: `@import url(a.css);`) */
    STATEMENT: 'STATEMENT',

    /** block with rule blocks inside (ex: `@media (...) { .a {...} }`) */
    GROUP: 'GROUP',

    /** conditional group (ex: `@media`, `@supports`, `@container`) */
    CONDITIONAL_GROUP: 'CONDITIONAL_GROUP',

    /** block with descriptors (ex: `@font-face { font-family: x; }`) */
    DESCRIPTORS: 'DESCRIPTORS',

    /** block with keyframe selectors (`from`, `to`, `50%`) */
    KEYFRAMES: 'KEYFRAMES',

    /** block with other at-rules inside (ex: `@font-feature-values`) */
    NESTED_AT_RULES: 'NESTED_AT_RULES',

}


export default IStatementType
