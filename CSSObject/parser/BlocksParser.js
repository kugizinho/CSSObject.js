import ICSS from "../enums/ICSS.js"
import Rule from "../rules/Rule.js"
import Selector from "../queries/Selector.js"
import BlockRule from "../rules/BlockRule.js"
import VariableRule from "../rules/VariableRule.js"
import CommentBlock from "./CommentBlock.js"


/**
 * Class BlocksParser
 * @class BlocksParser
 */
const BlocksParser = (Base) => class extends Base {

    /**
     * get block
     * @param {object} block object block
     * @returns object
     */
     block(block) {
        let [ query, rules ] = block.split(ICSS.BLOCK.BEGIN)

        return new BlockRule({
            query: query.trim(),
            selectors: this.selectors(query),
            rules: this.rules(rules)
        })
    }

    /**
     * get selectors of block
     * @param {string} query 
     * @returns Selector[]
     */
    selectors(query) {
        return query.split(ICSS.COMMA)
            .map(s => new Selector(s.trim()))
    }

    /**
     * get rules of block
     * @param {string} rules 
     * @returns Rule[]
     */
    rules(rules) {
        rules = this.dataURI(rules)
        
        return rules.split(ICSS.SEMICOLON)
            .filter(r => r.trim() != ICSS.EMPTY)
            .filter(r => !r.includes(ICSS.BRACKET.EMPTY))
            .filter(r => !r.split(ICSS.DOTS).map(i => i.trim()).includes(ICSS.EMPTY))
            .map(rule => {
                let [ prop, value ] = rule.split(ICSS.DOTS).map(i => i.trim())
                return new Rule(prop, ICSS.REGEX_REPLACE(value, ICSS.DATA_URI.VALUES))
            })
    }

    /**
     * get variables of blocks
     * @param {array} blocks
     * @param {object} statments
     * @returns VariableRule[]
     */
    variables(blocks, statments) {
        let variables = []
        const variable = (rule, block, statment = null, kind = null) => {
            const v = new VariableRule(rule.prop, rule.value, block.query, kind)
            // references (non-enumerable: keeps JSON output the same)
            Object.defineProperty(v, 'references', {
                value: { block, rule, statment, usages: [] }, writable: true, configurable: true
            })
            return v
        }

        blocks.map(b => {
            let rules = b.rules.filter(r => r.prop.startsWith(ICSS.VARIABLE))
            if (rules.length > 0)
                rules.map(r => variables.push(variable(r, b)))
        })

        Object.entries(statments).map(([stat, statrules]) => {
            statrules.map(blcks => {
                if (blcks.blocks) blcks.blocks.map(b => {
                    let rules = b.rules.filter(r => r.prop.startsWith(ICSS.VARIABLE))
                    if (rules.length > 0) rules.map(r => {
                        variables.push(variable(r, b, blcks, stat))
                    })
                })
            })
        })

        return variables
    }

    /**
     * get comments block
     * @param {string} cssText
     * @returns CommentBlock[]
     */
    comment(cssText) {
        let comments = [], index = 0

        while ((index = cssText.indexOf(ICSS.COMMENT.BEGIN, index)) >= 0) {
            let end = cssText.indexOf(ICSS.COMMENT.END, index + 2)
            if (end < 0) end = cssText.length

            let text = cssText.slice(index + 2, end).replace(/\r/g, ICSS.EMPTY)
            let first = cssText.slice(0, index).split(ICSS.BREAK_LINE).length
            let last = first + text.split(ICSS.BREAK_LINE).length - 1
            let line = first == last ? first : Array.from({ length: last - first + 1 }, (_, i) => first + i)

            comments.push(new CommentBlock(text, line, [index, end + 2]))
            index = end + 2
        }

        return comments
    }

    /**
     * find and replace keys of data URI's (data URI support)
     * @param {string} rules 
     * @returns {string}
     */
    dataURI(rules) {
        if (rules.includes(ICSS.DATA_URI.KEY)) {
            let uris = rules.split(ICSS.BRACKET.BEGIN)
                .filter(r => r.includes(ICSS.BRACKET.END))
                .map(r => {
                    if (r.startsWith(r)) return r.split(ICSS.BRACKET.END).shift()
                })
            
            uris.map(uri => rules = rules.replace(uri, ICSS.REGEX_REPLACE(uri, ICSS.DATA_URI.KEYS)))
        }
        
        return rules
    }

}


export default BlocksParser
