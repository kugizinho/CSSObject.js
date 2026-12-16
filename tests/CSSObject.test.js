import { vi } from 'vitest';
import CSSObject from '../CSSObject/CSSObject';
import { localExpected, externalExpected } from './CSSObjectExpected';

describe('Test the CSSObject in local stylesheet', () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('When we call the local function with local css loaded will receive the right return', () => {
        vi.spyOn(Object, 'values').mockReturnValue([
            {
                ownerNode: {
                    childNodes: [],
                    dataset: {},
                    innerText: '*{color:red}body{background-color:blue}',
                },
            },
        ]);
        const cssObject = new CSSObject();
        cssObject.local((style) => {
            expect(style).toEqual(localExpected);
        });
    });

    it("When we call the local function without local css loaded the callback function is not called", () => {
        vi.spyOn(Object, 'values').mockReturnValue([]);
        const cssObject = new CSSObject();
        cssObject.local(() => {
            expect(true).toBe(false);
        });
    });
});

describe('Test the CSSObject in external stylesheet', () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('When we call the external function with external css loaded will receive the right return', () => new Promise((done, fail) => {
        window.fetch = vi.fn().mockResolvedValue({
            text: () => Promise.resolve(externalExpected.css),
        });
        vi.spyOn(Object, 'values').mockReturnValue([
            {
                ownerNode: {
                    nodeName: 'LINK',
                },
                href: 'https://example.com/style.css',
            },
        ]);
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
        window.fetch = vi.fn().mockResolvedValue({
            text: () => Promise.resolve(''),
        });
        vi.spyOn(Object, 'values').mockReturnValue([]);
        const cssObject = new CSSObject();
        cssObject.external(() => {
            expect(true).toBe(false);
        });
        expect(window.fetch).toHaveBeenCalledTimes(0);
    });
});
