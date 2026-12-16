import { vi } from 'vitest';
import CSSObject from '../CSSObject/CSSObject';
import { localExpected, externalExpected } from './CSSObjectExpected';

/** mock of `document.styleSheets` */
const styleSheets = (sheets) => vi.spyOn(document, 'styleSheets', 'get').mockReturnValue(sheets);
const style = (text, name = null) => ({ ownerNode: { nodeName: 'STYLE', dataset: name ? { name } : {}, textContent: text } });
const link = (href) => ({ ownerNode: { nodeName: 'LINK' }, href });
const response = (text, ok = true) => vi.fn().mockResolvedValue({ ok, status: ok ? 200 : 404, text: () => Promise.resolve(text) });

describe('Test the CSSObject in local stylesheet', () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('When we call the local function with local css loaded will receive the right return', () => {
        styleSheets([ style('*{color:red}body{background-color:blue}') ]);
        const callback = vi.fn();
        const cssObject = new CSSObject();
        expect(cssObject.local(callback)).toBe(cssObject);
        expect(callback).toHaveBeenCalledTimes(1);
        expect(callback.mock.calls[0][0]).toEqual(localExpected);
    });

    it("When we call the local function without local css loaded the callback function is not called", () => {
        styleSheets([]);
        const callback = vi.fn();
        new CSSObject().local(callback);
        expect(callback).not.toHaveBeenCalled();
    });

    it('local without callback returns a promise with all stylesheets', async () => {
        styleSheets([ style('a{color:red}', 'a'), style('   '), style('b{color:blue}', 'b'), link('https://x.com/c.css') ]);
        const styles = await new CSSObject().local();
        expect(styles.map(s => s.filename)).toEqual(['a', 'b']);
    });

    it('only_files and ignore_files', async () => {
        styleSheets([ style('a{}', 'a'), style('b{}', 'b') ]);
        expect((await new CSSObject({ only_files: ['b'] }).local()).map(s => s.filename)).toEqual(['b']);
        expect((await new CSSObject({ ignore_files: ['b'] }).local()).map(s => s.filename)).toEqual(['a']);
    });
});

describe('Test the CSSObject in external stylesheet', () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('When we call the external function with external css loaded will receive the right return', () => new Promise((done, fail) => {
        window.fetch = response(externalExpected.css);
        styleSheets([ link('https://example.com/style.css') ]);
        const cssObject = new CSSObject();
        cssObject.external((style) => {
            try {
                expect(window.fetch).toHaveBeenCalledTimes(1);
                expect(window.fetch).toHaveBeenCalledWith('https://example.com/style.css');
                expect(style).toEqual(externalExpected);
                done();
            } catch (error) {
                fail(error);
            }
        });
    }));

    it("When we call the external function without external css loaded the callback function is not called", () => {
        window.fetch = response('');
        styleSheets([]);
        const callback = vi.fn();
        new CSSObject().external(callback);
        expect(callback).not.toHaveBeenCalled();
        expect(window.fetch).toHaveBeenCalledTimes(0);
    });

    it('external without callback returns a promise with all stylesheets', async () => {
        window.fetch = response('a { color: red }');
        styleSheets([ link('https://x.com/a.css'), link('https://x.com/b.min.css?v=2#x'), style('c{}') ]);
        const styles = await new CSSObject().external();
        expect(styles.map(s => s.filename)).toEqual(['a.css', 'b.min.css']);
        expect(styles[0].blocks[0].query).toBe('a');
    });

    it('filters use the file name without query string (`?v=`) and hash', async () => {
        window.fetch = response('a { color: red }');
        styleSheets([ link('https://x.com/a.css?v=1'), link('https://x.com/b.min.css?v=2') ]);
        expect((await new CSSObject({ load_min: false }).external()).map(s => s.filename)).toEqual(['a.css']);
        expect((await new CSSObject({ ignore_files: ['a.css'] }).external()).map(s => s.filename)).toEqual(['b.min.css']);
    });

    it('external without callback is rejected when a stylesheet can not be loaded', async () => {
        window.fetch = response('', false);
        styleSheets([ link('https://x.com/a.css') ]);
        await expect(new CSSObject().external()).rejects.toThrow('a.css');
    });
});

describe('static and options', () => {
    it('static with and without callback', () => {
        const callback = vi.fn();
        const cssObject = new CSSObject();
        expect(cssObject.static('a { color: red }', callback)).toBe(cssObject);
        expect(callback.mock.calls[0][0].blocks[0].query).toBe('a');
        expect(cssObject.static('a { color: red }').blocks[0].query).toBe('a');
    });

    it('static with a text that is not a string does not throw', () => {
        const callback = vi.fn();
        expect(() => new CSSObject().static(null, callback)).not.toThrow();
        expect(callback).not.toHaveBeenCalled();
        expect(new CSSObject().static(null)).toBe(null);
    });

    it('references: false', () => {
        const style = new CSSObject({ references: false }).static('a { color: red }');
        expect(style.blocks[0].references).toBeUndefined();
        expect(new CSSObject().static('a { color: red }').blocks[0].references).toBeDefined();
    });
});
