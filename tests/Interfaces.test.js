import Rule from '../CSSObject/rules/Rule';
import CSSObject from '../CSSObject/CSSObject';
import Stylesheet from '../CSSObject/parser/Stylesheet';
import ICSSStatements from '../CSSObject/enums/ICSSStatements';
import IStatementType from '../CSSObject/enums/IStatementType';
import Statements from '../CSSObject/parser/Statements';
const STATEMENT_RULES = Statements.RULES;

const unitOf = value => new Rule('x', value).values.map(v => v.unitType);

describe('IUnit', () => {
    it('detects units of decimal and negative values', () => {
        expect(unitOf('1.5em')).toEqual(['EM']);
        expect(unitOf('-4px')).toEqual(['PIXELS']);
        expect(unitOf('.5s')).toEqual(['SECONDS']);
    });

    it('detects new units (MDN)', () => {
        expect(unitOf('90deg')).toEqual(['DEGREES']);
        expect(unitOf('100dvh')).toEqual(['DYNAMIC_VIEWPORT_HEIGHT']);
        expect(unitOf('50cqi')).toEqual(['CONTAINER_INLINE']);
        expect(unitOf('2fr')).toEqual(['FRACTION']);
        expect(unitOf('2dppx')).toEqual(['DOTS_PER_PIXEL']);
    });
});

describe('ICSSStatements', () => {
    const MDN = [
        'charset', 'color-profile', 'container', 'counter-style', 'custom-media', 'document',
        'font-face', 'font-feature-values', 'font-palette-values', 'function', 'import', 'keyframes',
        'layer', 'media', 'namespace', 'page', 'position-try', 'property', 'scope', 'starting-style',
        'supports', 'view-transition',
    ];

    it('has every at-rule of MDN', () => {
        const keys = Object.values(ICSSStatements).map(s => s.KEY);
        expect(keys.sort()).toEqual([...MDN].sort());
    });

    it('every statement has a rule class and a valid type', () => {
        Object.entries(ICSSStatements).forEach(([name, s]) => {
            expect(STATEMENT_RULES[name]).toBeTruthy();
            expect(Object.values(IStatementType)).toContain(s.TYPE);
        });
    });

    it('every statement has a list in the stylesheet', () => {
        const style = new Stylesheet('.a { color: red; }');
        expect(Object.keys(style.statements).sort())
            .toEqual(Object.values(ICSSStatements).map(s => s.LIST).sort());
    });

    it('does not confuse statements with the same prefix', () => {
        const style = new Stylesheet('@font-face { font-family: A; src: url(a.woff); }');
        expect(style.statements.fontfaces[0].name).toBe('A');
    });
});

describe('CSSObject options', () => {
    it('load_min is true by default and can be false', () => {
        expect(new CSSObject()._options.load_min).toBe(true);
        expect(new CSSObject({ load_min: false })._options.load_min).toBe(false);
    });
});
