import Text from '../CSSObject/utils/Text';
const { splitSafe, normalize } = Text;
import Rule from '../CSSObject/rules/Rule';
import Selector from '../CSSObject/queries/Selector';
import Stylesheet from '../CSSObject/parser/Stylesheet';

const rules = css => new Stylesheet(css).blocks[0].rules.map(r => [r.prop, r.value]);

describe('splitSafe', () => {
    it('does not split inside quotes, brackets and square brackets', () => {
        expect(splitSafe('content: "a;b"; color: red', ';')).toEqual(['content: "a;b"', ' color: red']);
        expect(splitSafe(':is(.a, .b) p, .c', ',')).toEqual([':is(.a, .b) p', ' .c']);
        expect(splitSafe('a[title="x, y"], b', ',')).toEqual(['a[title="x, y"]', ' b']);
        expect(splitSafe("content: 'it\\'s;'; a: b", ';')).toEqual(["content: 'it\\'s;'", ' a: b']);
    });

    it('accepts a regex separator', () => {
        expect(splitSafe('screen and (a: b) and (c)', /^\s+and\s+/)).toEqual(['screen', '(a: b)', '(c)']);
    });
});

describe('normalize', () => {
    it('keeps spaces inside strings', () => {
        expect(normalize('a  {\n\tcontent: "a  b";\n}')).toBe('a { content: "a  b"; }');
    });
});

describe('Strings and urls', () => {
    it('`;` and `}` inside strings', () => {
        expect(rules('.a { content: "a;b"; color: red }')).toEqual([['content', '"a;b"'], ['color', 'red']]);
        expect(new Stylesheet('.a { content: "}" } .b { color: red }').blocks.map(b => b.query)).toEqual(['.a', '.b']);
    });

    it('comments inside strings are text', () => {
        const style = new Stylesheet('.a { content: "/* x */"; }');
        expect(style.comments).toEqual([]);
        expect(rules('.a { content: "/* x */"; }')).toEqual([['content', '"/* x */"']]);
    });

    it('data URI and urls with query string are not changed', () => {
        const url = css => new Stylesheet(css).blocks[0].rules[0].values[0].values.url;
        expect(url('.a { background: url(data:image/png;base64,iVBOR=) }')).toBe('data:image/png;base64,iVBOR=');
        expect(url('.a { background: url("i.png?w=1&h=2") }')).toBe('i.png?w=1&h=2');
        expect(rules('.a { content: "x=y" }')).toEqual([['content', '"x=y"']]);
        expect(url('.a { background: url(http://a.com/i.png) }')).toBe('http://a.com/i.png');
    });
});

describe('Rule values', () => {
    const item = (type, value, unit, unitType) => unit === undefined ? { type, value } : { type, value, unit, unitType };

    it('value is always the text, values are the items with type', () => {
        const rule = new Rule('box-shadow', '0 1px red, 0 2px blue');
        expect(rule.value).toBe('0 1px red, 0 2px blue');
        expect(rule.values).toEqual([
            item('value', 0, '', 'NO_UNIT'), item('value', 1, 'px', 'PIXELS'), item('keyword', 'red'),
            item('operator', ','),
            item('value', 0, '', 'NO_UNIT'), item('value', 2, 'px', 'PIXELS'), item('keyword', 'blue'),
        ]);
    });

    it('strings with spaces are one value', () => {
        expect(new Rule('font-family', '"Open Sans", Arial').values).toEqual([item('string', 'Open Sans'), item('operator', ','), item('keyword', 'Arial')]);
        expect(new Rule('grid-template-areas', '"a b" "c d"').values.map(v => v.value)).toEqual(['a b', 'c d']);
    });

    it('functions (many, nested, url with spaces)', () => {
        const transform = new Rule('transform', 'translate(10px, 20px) rotate(45deg)');
        expect(transform.value).toBe('translate(10px, 20px) rotate(45deg)');
        expect(transform.values.map(f => f.name)).toEqual(['translate', 'rotate']);
        expect(transform.values[0].values).toEqual({ x: item('value', 10, 'px', 'PIXELS'), y: item('value', 20, 'px', 'PIXELS') });
        expect(transform.values[1].values).toEqual({ value: item('value', 45, 'deg', 'DEGREES') });

        const fallback = new Rule('color', 'var(--a, var(--b, red))');
        const [ a ] = fallback.values;
        expect([a.type, a.name]).toEqual(['variable', '--a']);
        expect(a.values.fallback[0].name).toBe('--b');
        expect(a.values.fallback[0].values.fallback).toEqual([item('keyword', 'red')]);

        expect(new Rule('background', 'url("a b.png") no-repeat').values[0].values.url).toBe('a b.png');
    });

    it('!important only at the end', () => {
        expect(new Rule('color', 'red ! important').isImportant).toBe(true);
        expect(new Rule('content', '"hi!"').isImportant).toBe(false);
        expect(new Rule('content', '"hi!"').value).toBe('"hi!"');
    });

    it('numbers and units', () => {
        expect(new Rule('width', '10PX').values).toEqual([item('value', 10, 'PX', 'PIXELS')]);
        expect(new Rule('margin-top', '0px').values).toEqual([item('value', 0, 'px', 'PIXELS')]);
        expect(new Rule('color', '#000').values).toEqual([item('value', '#000', '', 'COLOR')]);
    });

    it('slash and operators are separated, even without spaces', () => {
        expect(new Rule('aspect-ratio', '4/3').values).toEqual([item('value', 4, '', 'NO_UNIT'), item('operator', '/'), item('value', 3, '', 'NO_UNIT')]);
        expect(new Rule('width', 'calc(100% - 2 * 10px)').values[0].values.expression.map(i => i.type))
            .toEqual(['value', 'operator', 'value', 'operator', 'value']);
    });
});

describe('Selectors', () => {
    const simples = s => s.compounds.map(c => c.simpleSelectors.map(x => x.name));

    it('commas inside :is() and spaces inside attributes', () => {
        expect(new Stylesheet(':is(.a, .b) p { color: red }').blocks[0].selectors.map(s => s.name)).toEqual([':is(.a, .b) p']);
        expect(simples(new Selector('a[title="x y"]'))).toEqual([['a', '[title="x y"]']]);
    });

    it('simple selector type by the first character', () => {
        const type = q => new Selector(q).compounds[0].simpleSelectors[0].type;
        expect(type('a:hover')).toBe('HTMLSelector');
        expect(type('h1')).toBe('HTMLSelector');
        expect(type('::before')).toBe('PseudoElementSelector');
        expect(type(':root')).toBe('PseudoSelector');
        expect(type('&:hover')).toBe('NestingSelector');
        expect(type('50%')).toBe('PercentageSelector');
    });

    it('pseudos of any selector, in their compound', () => {
        const pseudo = q => new Selector(q).compounds.at(-1).pseudo;
        expect(pseudo('a:hover')).toEqual({ name: ':hover', type: 'PseudoClass' });
        expect(pseudo('#id.class:hover').name).toBe(':hover');
        expect(pseudo('li:nth-child(2n+1)')).toEqual({ name: ':nth-child', value: '2n+1', type: 'PseudoClass' });
        expect(pseudo('a:hover::before').map(p => p.type)).toEqual(['PseudoClass', 'PseudoElement']);
        expect(pseudo('.btn@click').type).toBe('PseudoEvent');
    });
});

describe('Statements', () => {
    it('@media with `or` and range', () => {
        const or = new Stylesheet('@media (min-width: 1px) or (orientation: portrait) { .a { color: red } }').statements.medias[0];
        expect(or.queries.map(q => q.rules.map(r => r.prop))).toEqual([['min-width'], ['orientation']]);

        const range = new Stylesheet('@media (400px <= width <= 700px) { .a { color: red } }').statements.medias[0];
        expect(range.queries[0].rules.map(r => [r.prop, r.value])).toEqual([['min-width', '400px'], ['max-width', '700px']]);
    });

    it('@media `not` and `only`', () => {
        const media = new Stylesheet('@media only screen and (min-width: 1px), not print { .a { color: red } }').statements.medias[0];
        expect(media.queries.map(q => [q.types, q.only, q.not])).toEqual([[['screen'], true, false], [['print'], false, true]]);
    });

    it('@container with range', () => {
        const container = new Stylesheet('@container (width > 300px) { .a { color: red } }').statements.containers[0];
        expect(container.conditions.map(r => [r.prop, r.value])).toEqual([['min-width', '300px']]);
    });

    it('@import with layer and supports', () => {
        const [ rule ] = new Stylesheet('@import url("a.css") layer(base) supports(display: grid) screen;').statements.imports;
        expect(rule.url).toBe('url("a.css")');
        expect(rule.layer).toBe('base');
        expect(rule.supports).toBe('display: grid');
        expect(rule.where).toEqual(['screen']);
    });

    it('statements with strings containing braces', () => {
        const style = new Stylesheet('@media screen { .a { content: "}" } } .b { color: red }');
        expect(style.statements.medias[0].blocks.map(b => b.query)).toEqual(['.a']);
        expect(style.blocks.map(b => b.query)).toEqual(['.b']);
    });
});
