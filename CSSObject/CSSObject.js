import Stylesheet from "./parser/Stylesheet.js"


/**
 * CSSObject Main Class
 * parse yours css files and local stylesheets
 *
 *   // callback (chainable)
 *   CSSObj.local(sheet => ...).external(sheet => ...)
 *
 *   // promise (all stylesheets)
 *   const sheets = await CSSObj.external()
 */
 class CSSObject {

    /**
     * CSSObject constructor
     * @param {object} options
     * @returns CSSObject
     */
    constructor(options = {}) {
        this.options(options)

        return this
    }

    /**
     * set options to get external stylesheets
     * @param {object} options options
     * @returns CSSObject
     */
    options(options = {}) {
        this.__defaultOptions__ = {

            /**
             * load only especified css files, if used `ignore_files` isn't used
             * @type string[]
             */
            only_files: (options.only_files || []),

            /**
             * ignore css files
             * @type string[]
             */
            ignore_files: (options.ignore_files || []),

            /**
             * load minified css (default `true`)
             * @type boolean
             */
            load_min: (options.load_min ?? true),

            /**
             * build the references of the stylesheets (default `true`)
             * @type boolean
             */
            references: (options.references ?? true),
        }

        this._options = { ...this.__defaultOptions__, ...options }
        return this
    }

    /**
     * get static stylesheet
     * @param {string} text css text
     * @param {function} callback callback
     * @returns {CSSObject|Stylesheet|null} with callback `this` (chainable), without the stylesheet
     */
    static(text, callback = null) {
        const style = typeof text == 'string' ? this.__stylesheet(text) : null
        if (!callback) return style

        if (style) callback(style)
        return this
    }

    /**
     * get local stylesheets (`<style>`)
     * @param {function} callback callback (called for each stylesheet)
     * @returns {CSSObject|Promise<Stylesheet[]>} with callback `this` (chainable), without a promise
     */
    local(callback = null) {
        const styles = this.__sheets()
            .filter(sheet => sheet.ownerNode.nodeName != 'LINK')
            .filter(sheet => (sheet.ownerNode.textContent || '').trim() != '')
            .map(sheet => ({ sheet, filename: sheet.ownerNode.dataset?.name || null }))
            .filter(({ filename }) => this.__accept(filename))
            .map(({ sheet, filename }) => this.__stylesheet(sheet.ownerNode.textContent, filename))

        if (!callback) return Promise.resolve(styles)

        styles.forEach(style => callback(style))
        return this
    }

    /**
     * get external stylesheets (`<link>`)
     * @param {function} callback callback (called for each stylesheet)
     * @returns {CSSObject|Promise<Stylesheet[]>} with callback `this` (chainable), without a promise
     *   (rejected if a stylesheet can't be loaded)
     */
    external(callback = null) {
        const loads = this.__sheets()
            .filter(sheet => sheet.ownerNode.nodeName == 'LINK' && sheet.href)
            .map(sheet => [ sheet.href, this.__filename(sheet.href) ])
            .filter(([, filename]) => this.__accept(filename))
            .map(([ link, filename ]) => this.__external(link, filename))

        if (!callback) return Promise.all(loads)

        loads.forEach(load => load
            .then(style => callback(style))
            .catch(err => console.error(err)))
        return this
    }

    /**
     * document stylesheets with owner node (`<style>` or `<link>`)
     * @private
     * @returns {CSSStyleSheet[]}
     */
    __sheets() {
        return Array.from(document.styleSheets).filter(sheet => sheet.ownerNode != null)
    }

    /**
     * new stylesheet with the options
     * @private
     */
    __stylesheet(text, filename = null) {
        return new Stylesheet(text, filename, { references: this._options.references })
    }

    /**
     * file name of a link, without query and hash (`a/b.min.css?v=2#x` -> `b.min.css`)
     * @private
     * @param {string} link
     * @returns {string}
     */
    __filename(link) {
        return link.split(/[?#]/).shift().split('/').pop()
    }

    /**
     * the file can be loaded? (`only_files`, `ignore_files` and `load_min` options)
     * @private
     * @param {string|null} filename
     * @returns {boolean}
     */
    __accept(filename) {
        const { only_files, ignore_files, load_min } = this._options
        if (!load_min && filename && filename.endsWith('.min.css')) return false
        if (only_files.length > 0) return only_files.includes(filename)
        return !ignore_files.includes(filename)
    }

    /**
     * load external stylesheet
     * @private
     * @param {string} link link to external stylesheet
     * @param {string} filename
     * @returns {Promise<Stylesheet>}
     */
    async __external(link, filename) {
        const res = await fetch(link)
        if (!res.ok) throw new Error(`CSSObject: ${link} (${res.status})`)
        return this.__stylesheet(await res.text(), filename)
    }
}


export default CSSObject
