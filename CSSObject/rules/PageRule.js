import DescriptorsRule from "./groups/DescriptorsRule.js"


/**
 * Class PageRule
 * printed page (margin at-rules in `atrules`)
 * `@page :first { margin: 1in; @top-center { content: "x"; } }`
 * @see https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@page
 * @class PageRule
 */
class PageRule extends DescriptorsRule {

    /**
     * read page selector (`:first`, `wide:left`...)
     * @param {string} prelude
     */
    header(prelude) {
        this.selector = prelude != '' ? prelude : null
    }

}


export default PageRule
