import Rule from '../CSSObject/rules/Rule';
import Stylesheet from '../CSSObject/parser/Stylesheet';
import ICSSStatments from '../CSSObject/enums/ICSSStatments';
import IStatmentType from '../CSSObject/enums/IStatmentType';

const unitOf = value => new Rule('x', value).values.map(v => v.unit);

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

describe('ICSSStatments', () => {
    const MDN = [
        'charset', 'color-profile', 'container', 'counter-style', 'custom-media', 'document',
        'font-face', 'font-feature-values', 'font-palette-values', 'function', 'import', 'keyframes',
        'layer', 'media', 'namespace', 'page', 'position-try', 'property', 'scope', 'starting-style',
        'supports', 'view-transition',
    ];

    it('has every at-rule of MDN', () => {
        const keys = Object.values(ICSSStatments).map(s => s.KEY);
        expect(keys.sort()).toEqual([...MDN].sort());
    });

    it('every statment has a delimiter and a valid type', () => {
        Object.values(ICSSStatments).forEach(s => {
            expect(s.DELIMITER).toBeTruthy();
            expect(Object.values(IStatmentType)).toContain(s.TYPE);
        });
    });

    it('parser only handles statments with a parser method', () => {
        const style = new Stylesheet('.a { color: red; }');
        expect(Object.keys(style.statments).sort())
            .toEqual(['charsets', 'fontfaces', 'imports', 'keyframes', 'medias']);
    });

    it('does not confuse statments with the same prefix', () => {
        const style = new Stylesheet('@font-face { font-family: A; src: url(a.woff); }');
        expect(style.statments.fontfaces[0].name).toBe('A');
    });
});
