/**
 * @enum ICombiner
 * Selector combinators
 */
const ICombiner = {

    /** Combinator Descendant Selector */
    DescendantSelector: " ",

    /** Combinator Children Selector */
    ChildSelector: ">",

    /** Combinator Adjacent Sibling Selector */
    AdjacentSibling: "+",

    /** Combinator General Sibling Selector */
    GeneralSibling: "~",

    /** Column Combiner (`col || td`, experimental) */
    ColumnCombiner: "||",

}


export default ICombiner
