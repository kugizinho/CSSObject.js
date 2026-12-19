import Rule from '../CSSObject/rules/Rule';

const mapped = (property, value) => new Rule(property, value).fields;
const fn = value => new Rule('x', value).values[0].fields;
const items = value => new Rule('x', value).values[0].values;
const v = (value, unit = '', metric = 'NO_UNIT') => ({ type: 'value', value, unit, metric });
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
        expect(bg.image.values).toEqual([{ type: 'string', value: 'x.png' }]);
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

    it('by position, candidates; calc and unknown functions have only values', () => {
        expect(fn('clamp(1rem, 2.5vw, 2rem)').preferred).toEqual(v(2.5, 'vw', 'VIEWPORT_WIDTH'));
        expect(fn('repeat(auto-fill, minmax(200px, 1fr))').tracks.fields).toEqual({ min: v(200, 'px', 'PIXELS'), max: v(1, 'fr', 'FRACTION') });
        expect(fn('min(100%, 600px)').candidates).toEqual([v(100, '%', 'PERCENTAGE'), v(600, 'px', 'PIXELS')]);
        expect(fn('calc(100% - 10px)')).toBeUndefined();
        expect(items('calc(100% - 10px)').map(i => i.value)).toEqual([100, '-', 10]);
        expect(fn('foo(1px)')).toBeUndefined();
        expect(items('foo(1px)')).toEqual([v(1, 'px', 'PIXELS')]);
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

describe('PropertyMapper: shadows (layers)', () => {
    it('box-shadow: inset and color in any position, spread', () => {
        const [ inner, outer ] = mapped('box-shadow', 'inset 0 1px 2px 0 rgb(0 0 0 / 20%), red 0 0 5px');
        expect(inner.inset).toBe(true);
        expect(inner.y).toEqual(v(1, 'px', 'PIXELS'));
        expect(inner.color.name).toBe('rgb');
        expect(outer).toEqual({ inset: false, x: v(0), y: v(0), blur: v(5, 'px', 'PIXELS'), spread: v(0), color: k('red') });
        expect(mapped('box-shadow', 'none')).toEqual({ none: true });
    });

    it('text-shadow', () => {
        expect(mapped('text-shadow', 'red 1px 1px')).toEqual({ x: v(1, 'px', 'PIXELS'), y: v(1, 'px', 'PIXELS'), blur: v(0), color: k('red') });
    });
});

describe('FunctionRule: value, values and fields', () => {
    it('values are the items inside, fields only for the functions in the table', () => {
        const [ rgb ] = new Rule('color', 'rgb(255 0 0 / 50%)').values;
        expect(rgb.value).toBe('rgb(255 0 0 / 50%)');
        expect(rgb.values).toEqual([v(255), v(0), v(0), { type: 'operator', value: '/' }, v(50, '%', 'PERCENTAGE')]);
        expect(rgb.fields.alpha).toBe(rgb.values[4]);
    });

    it('var: values are the fallback; url: values are the address', () => {
        const [ variable ] = new Rule('color', 'var(--a, red)').values;
        expect([variable.type, variable.name, variable.values]).toEqual(['variable', '--a', [k('red')]]);
        expect(variable.fields).toBeUndefined();
        expect(new Rule('color', 'var(--a)').values[0].values).toEqual([]);
        const [ url ] = new Rule('background', 'url(a.png)').values;
        expect(url.values).toEqual([{ type: 'string', value: 'a.png' }]);
        expect(url.fields).toBeUndefined();
    });
});

describe('FunctionMapper: shapes, matrix, colors, images, easing, anchor, counter', () => {
    it('polygon, circle, ellipse, inset', () => {
        expect(fn('polygon(evenodd, 0 0, 10px 0)')).toEqual({ fill: k('evenodd'), points: [{ x: v(0), y: v(0) }, { x: v(10, 'px', 'PIXELS'), y: v(0) }] });
        expect(fn('polygon(50% 0%, 100% 100%)').fill).toEqual(k('nonzero'));
        expect(fn('circle(50px at center)')).toEqual({ radius: v(50, 'px', 'PIXELS'), position: k('center') });
        expect(fn('circle()')).toEqual({ radius: k('closest-side'), position: k('center') });
        expect(fn('ellipse(40% 30% at 20% 50%)').radiusY).toEqual(v(30, '%', 'PERCENTAGE'));
        const inset = fn('inset(10px 20px round 5px)');
        expect([inset.left, inset.round.bottomRight]).toEqual([v(20, 'px', 'PIXELS'), v(5, 'px', 'PIXELS')]);
        expect(fn('inset(10px)').round).toBe(null);
    });

    it('matrix (always 6) and matrix3d (always 16)', () => {
        expect(fn('matrix(1, 0, 0, 1, 10, 20)').ty).toEqual(v(20));
        expect(fn('matrix(1, 0)')).toBeUndefined();
        const rows = fn('matrix3d(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 10, 20, 0, 1)').rows;
        expect(rows.length).toBe(4);
        expect(rows[3][1]).toEqual(v(20));
    });

    it('color-mix and light-dark', () => {
        const mix = fn('color-mix(in oklch longer hue, red 40%, blue)');
        expect(mix.space).toEqual(k('oklch'));
        expect(mix.hue).toEqual([k('longer'), k('hue')]);
        expect(mix.colors).toEqual([{ color: k('red'), percentage: v(40, '%', 'PERCENTAGE') }, { color: k('blue'), percentage: null }]);
        expect(fn('light-dark(white, black)')).toEqual({ light: k('white'), dark: k('black') });
    });

    it('image-set, linear easing, anchor, counter, env', () => {
        const [ a, b ] = fn('image-set("a.png" 2x, "a.avif" type("image/avif"))').images;
        expect([a.image.value, a.resolution]).toEqual(['a.png', v(2, 'x', 'X')]);
        expect([b.resolution, b.type.name]).toEqual([v(1, 'x', 'X'), 'type']);
        expect(fn('linear(0, 0.5 25% 75%, 1)').stops[1]).toEqual({ output: v(0.5), input: [v(25, '%', 'PERCENTAGE'), v(75, '%', 'PERCENTAGE')] });
        expect(fn('anchor(--tooltip right, 10px)')).toEqual({ name: k('--tooltip'), side: k('right'), fallback: v(10, 'px', 'PIXELS') });
        expect(fn('anchor-size(width)')).toEqual({ name: null, size: k('width'), fallback: null });
        expect(fn('counters(item, ".", upper-roman)')).toEqual({ name: k('item'), separator: { type: 'string', value: '.' }, style: k('upper-roman') });
        expect(fn('counter(item)').style).toEqual(k('decimal'));
        expect(fn('env(safe-area-inset-top, 20px)')).toEqual({ name: k('safe-area-inset-top'), fallback: v(20, 'px', 'PIXELS') });
        expect(fn('fit-content(200px)')).toEqual({ value: v(200, 'px', 'PIXELS') });
    });

    it('math functions have only values, with operators', () => {
        expect(fn('sin(45deg)')).toBeUndefined();
        expect(items('pow(2, 3)').map(i => i.value)).toEqual([2, ',', 3]);
        expect(items('calc(sin(45deg) * 10px)').map(i => i.type)).toEqual(['function', 'operator', 'value']);
    });
});
