import fs from 'fs';
import Stylesheet from '../CSSObject/parser/Stylesheet';

/** the example must show every case of the project */
describe('example/example.css', () => {
    const style = new Stylesheet(fs.readFileSync('example/example.css', 'utf8'), 'example.css');

    it('has every statement', () => {
        const empty = Object.entries(style.statements).filter(([, list]) => list.length == 0).map(([name]) => name);
        expect(empty).toEqual([]);
    });

    it('only the block without selector is a warning', () => {
        expect(style.warnings.map(w => w.message)).toEqual(['empty selector']);
    });

    it('has nesting, pseudo-events, unknown at-rules and mapped values', () => {
        const queries = style.blocks.map(b => b.query);
        expect(style.blocks.some(b => b.nesting)).toBe(true);
        expect(queries).toEqual(expect.arrayContaining(['.btn@click', '.btn@dblclick', '@-ms-viewport']));
        const rules = style.blocks.flatMap(b => b.rules);
        expect(rules.filter(r => r.fields).length).toBeGreaterThan(30);
    });
});
