/**
 * Class ValueRule
 * an item of a value (`10px`, `auto`, `"Open Sans"`, `/`)
 *
 *   `10px`        -> { type: 'value', value: 10, unit: 'px', unitType: 'PIXELS' }
 *   `#fff`        -> { type: 'value', value: '#fff', unit: '', unitType: 'COLOR' }
 *   `auto`        -> { type: 'keyword', value: 'auto' }
 *   `"Open Sans"` -> { type: 'string', value: 'Open Sans' }
 *   `/`           -> { type: 'operator', value: '/' }
 *
 * functions and `var()` are `FunctionRule`
 * @class ValueRule
 */
class ValueRule {

    /**
     * Initialize ValueRule
     * @param {string} type `value`, `keyword`, `string` or `operator`
     * @param {*} value
     * @param {string|null} unit written unit (`px`), only for `value`
     * @param {string|null} unitType name of the unit in `IUnit` (`PIXELS`), only for `value`
     */
    constructor(type, value, unit = null, unitType = null) {
        this.type = type
        this.value = value
        if (type == 'value') {
            this.unit = unit ?? ''
            this.unitType = unitType ?? 'NO_UNIT'
        }
    }

}


export default ValueRule
