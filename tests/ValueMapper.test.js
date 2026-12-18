import Rule from '../CSSObject/rules/Rule';

const mapped = (property, value) => new Rule(property, value).mapped;
const fn = value => new Rule('x', value).values[0].values;
const v = (value, unit = '', unitType = 'NO_UNIT') => ({ type: 'value', value, unit, unitType });
const k = value => ({ type: 'keyword', value });

describe('PropertyMapper: by position', () => {
    it('BOX: 1 to 4 values', () => {
        expect(mapped('margin', '10px')).toEqual({ top: v(10, 'px', 'PIXELS'), right: v(10, 'px', 'PIXELS'), bottom: v(10, 'px', 'PIXELS'), left: v(10, 'px', 'PIXELS') });
        expect(mapped('margin', '10px auto')).toEqual({ top: v(10, 'px', 'PIXELS'), right: k('auto'), bottom: v(10, 'px', 'PIXELS'), left: k('auto') });
        expect(mapped('padding', '1px 2px 3px')).toEqual({ top: v(1, 'px', 'PIXELS'), right: v(2, 'px', 'PIXELS'), bottom: v(3, 'px', 'PIXELS'), left: v(2, 'px', 'PIXELS') });
        expect(mapped('margin', '1px 2px 3px 4px 5px')).toBeUndefined();
    });

    it('ROW_COLUMN, X_Y, START_END', () => {
        expect(mapped('gap', '1rem')).toEqual({ row: v(1, 'rem', 'REM'), column: v(1, 'rem', 'REM') });
        expect(mapped('overflow', 'hidden auto')).toEqual({ x: k('hidden'), y: k('auto') });
        expect(mapped('margin-inline', '10px')).toEqual({ start: v(10, 'px', 'PIXELS'), end: v(10, 'px', 'PIXELS') });
    });

    it('properties out of the table have no mapped', () => {
        expect(mapped('color', 'red')).toBeUndefined();
    });
});

describe('PropertyMapper: with slash', () => {
    it('CORNERS', () => {
        const radius = mapped('border-radius', '10px 20px / 5px');
        expect(radius.horizontal.topRight).toEqual(v(20, 'px', 'PIXELS'));
        expect(radius.vertical.bottomLeft).toEqual(v(5, 'px', 'PIXELS'));
    });

    it('grid and aspect-ratio (with the css defaults)', () => {
        expect(mapped('grid-row', '1/span 2')).toEqual({ start: v(1), end: [k('span'), v(2)] });
        expect(mapped('grid-column', '3')).toEqual({ start: v(3), end: k('auto') });
        expect(mapped('grid-area', 'header')).toEqual({ rowStart: k('header'), columnStart: k('header'), rowEnd: k('header'), columnEnd: k('header') });
        expect(mapped('aspect-ratio', '16 / 9')).toEqual({ auto: false, width: v(16), height: v(9) });
        expect(mapped('aspect-ratio', 'auto 4/3')).toEqual({ auto: true, width: v(4), height: v(3) });
    });
});

describe('PropertyMapper: by type (any order)', () => {
    it('border', () => {
        expect(mapped('border', 'dashed red thick')).toEqual({ style: k('dashed'), color: k('red'), width: k('thick') });
        expect(mapped('border', 'var(--b)')).toBeUndefined();
    });

    it('font', () => {
        const font = mapped('font', 'italic bold 16px/1.5 "Open Sans", Arial, sans-serif');
        expect(font.style).toEqual(k('italic'));
        expect(font.size).toEqual(v(16, 'px', 'PIXELS'));
        expect(font.lineHeight).toEqual(v(1.5));
        expect(font.family.map(f => f.value)).toEqual(['Open Sans', 'Arial', 'sans-serif']);
        expect(mapped('font', 'menu')).toBeUndefined();
    });

    it('transition and animation (layers)', () => {
        const [ opacity, transform ] = mapped('transition', 'opacity .3s ease-in-out 1s, transform 200ms cubic-bezier(.4, 0, .2, 1)');
        expect(opacity).toEqual({ property: k('opacity'), duration: v(0.3, 's', 'SECONDS'), timing: k('ease-in-out'), delay: v(1, 's', 'SECONDS') });
        expect(transform.timing.name).toBe('cubic-bezier');
        expect(mapped('animation', 'spin 2s linear infinite').iterations).toEqual(k('infinite'));
    });

    it('background', () => {
        const bg = mapped('background', '#fff url("x.png") no-repeat right 8px top 8px / 16px 16px');
        expect(bg.image.values.url).toBe('x.png');
        expect(bg.repeat).toEqual(k('no-repeat'));
        expect(bg.size).toEqual([v(16, 'px', 'PIXELS'), v(16, 'px', 'PIXELS')]);
        expect(bg.color).toEqual(v('#fff', '', 'COLOR'));
    });
});

describe('FunctionMapper', () => {
    it('colors: new and old syntax', () => {
        expect(fn('rgb(255 0 0 / 50%)')).toEqual({ r: v(255), g: v(0), b: v(0), alpha: v(50, '%', 'PERCENTAGE') });
        expect(fn('rgba(255, 0, 0, 0.5)')).toEqual({ r: v(255), g: v(0), b: v(0), alpha: v(0.5) });
        expect(fn('rgb(255, 0, 0)').alpha).toEqual(v(1));
        expect(fn('hsl(120deg 100% 50% / .3)').h).toEqual(v(120, 'deg', 'DEGREES'));
        expect(fn('color(display-p3 1 0 0 / 0.5)').space).toEqual(k('display-p3'));
    });

    it('transforms with the defaults of each function', () => {
        expect(fn('translate(10px)')).toEqual({ x: v(10, 'px', 'PIXELS'), y: v(0) });
        expect(fn('scale(2)')).toEqual({ x: v(2), y: v(2) });
        expect(fn('rotate(45deg)')).toEqual({ value: v(45, 'deg', 'DEGREES') });
    });

    it('by position, candidates and expression', () => {
        expect(fn('clamp(1rem, 2.5vw, 2rem)').preferred).toEqual(v(2.5, 'vw', 'VIEWPORT_WIDTH'));
        expect(fn('repeat(auto-fill, minmax(200px, 1fr))').tracks.values).toEqual({ min: v(200, 'px', 'PIXELS'), max: v(1, 'fr', 'FRACTION') });
        expect(fn('min(100%, 600px)').candidates).toEqual([v(100, '%', 'PERCENTAGE'), v(600, 'px', 'PIXELS')]);
        expect(fn('calc(100% - 10px)').expression.map(i => i.value)).toEqual([100, '-', 10]);
        expect(fn('foo(1px)')).toEqual({ arguments: [v(1, 'px', 'PIXELS')] });
    });

    it('gradients', () => {
        expect(fn('linear-gradient(to right, red, blue 50%)').direction).toEqual([k('to'), k('right')]);
        expect(fn('linear-gradient(red, blue)').direction).toEqual(k('to bottom'));
        const radial = fn('radial-gradient(ellipse closest-side at 20% 30%, red, blue)');
        expect([radial.shape, radial.size]).toEqual([k('ellipse'), k('closest-side')]);
        expect(radial.position).toEqual([v(20, '%', 'PERCENTAGE'), v(30, '%', 'PERCENTAGE')]);
        expect(fn('radial-gradient(50px at center, red, blue)').shape).toEqual(k('circle'));
        expect(fn('conic-gradient(from 45deg at 50% 50%, red, blue)').from).toEqual(v(45, 'deg', 'DEGREES'));
    });

    it('drop-shadow (color in any position)', () => {
        expect(fn('drop-shadow(red 2px 2px)')).toEqual({ x: v(2, 'px', 'PIXELS'), y: v(2, 'px', 'PIXELS'), blur: v(0), color: k('red') });
    });
});
