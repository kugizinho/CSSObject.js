import ConditionalGroupRule from "./groups/ConditionalGroupRule.js"


/**
 * Class ContainerRule
 * applies blocks by the container size or style
 * `@container sidebar (min-width: 400px) { ... }`
 * @see https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@container
 * @class ContainerRule
 */
class ContainerRule extends ConditionalGroupRule {

    /**
     * read container name and condition
     * @param {string} prelude
     */
    header(prelude) {
        const first = prelude.split(/\s|\(/).shift()
        const named = first != '' && !['not', 'style', 'scroll-state'].includes(first)
        this.name = named ? first : null
        super.header(named ? prelude.slice(first.length).trim() : prelude)
    }

}


export default ContainerRule
