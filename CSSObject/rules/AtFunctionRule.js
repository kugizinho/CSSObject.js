import DescriptorsRule from "./groups/DescriptorsRule.js"


/**
 * Class AtFunctionRule
 * custom css function (experimental)
 * `@function --double(--n <number>) returns <number> { result: calc(var(--n) * 2); }`
 * @see https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@function
 * @class AtFunctionRule
 */
class AtFunctionRule extends DescriptorsRule {

    /**
     * read name, parameters and return type
     * @param {string} prelude
     */
    header(prelude) {
        const [ name ] = prelude.split('(')
        const params = this.brackets(prelude)[0] || ''
        const returns = prelude.split(/\)\s*returns\s+/)[1]
        this.name = name.trim()
        this.parameters = params.split(',').map(p => p.trim()).filter(p => p != '')
            .map(p => { const [ name, ...type ] = p.split(/\s+/); return { name, type: type.join(' ') || null } })
        this.returns = returns ? returns.trim() : null
    }

    /** text inside the first brackets */
    brackets(text) {
        const open = text.indexOf('('), close = text.lastIndexOf(')')
        return open < 0 ? [] : [text.slice(open + 1, close)]
    }

}


export default AtFunctionRule
