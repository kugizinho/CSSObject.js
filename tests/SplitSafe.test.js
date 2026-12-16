import ICSS from '../CSSObject/enums/ICSS';
import Rule from '../CSSObject/rules/Rule';
import Selector from '../CSSObject/queries/Selector';
import Stylesheet from '../CSSObject/parser/Stylesheet';

const rules = css => new Stylesheet(css).blocks[0].rules.map(r => [r.prop, r.value]);

describe('ICSS.SPLIT_SAFE', () => {
    it('does not split inside quotes, brackets and square brackets', () => {
        expect(ICSS.SPLIT_SAFE('content: "a;b"; color: red', ';')).toEqual(['content: "a;b"', ' color: red']);
        expect(ICSS.SPLIT_SAFE(':is(.a, .b) p, .c', ',')).toEqual([':is(.a, .b) p', ' .c']);
        expect(ICSS.SPLIT_SAFE('a[title="x, y"], b', ',')).toEqual(['a[title="x, y"]', ' b']);
        expect(ICSS.SPLIT_SAFE("content: 'it\\'s;'; a: b", ';')).toEqual(["content: 'it\\'s;'", ' a: b']);
    });

    it('accepts a regex separator', () => {
        expect(ICSS.SPLIT_SAFE('screen and (a: b) and (c)', /^\s+and\s+/)).toEqual(['screen', '(a: b)', '(c)']);
    });
});

describe('ICSS.NORMALIZE', () => {
    it('keeps spaces inside strings', () => {
        expect(ICSS.NORMALIZE('a  {\n\tcontent: "a  b";\n}')).toBe('a { content: "a  b"; }');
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
        expect(rules('.a { background: url(data:image/png;base64,iVBOR=) }')[0][1][0].value).toBe('data:image/png;base64,iVBOR=');
        expect(rules('.a { background: url("i.png?w=1&h=2") }')[0][1][0].value).toBe('"i.png?w=1&h=2"');
        expect(rules('.a { content: "x=y" }')).toEqual([['content', '"x=y"']]);
        expect(rules('.a { background: url(http://a.com/i.png) }')[0][1][0].value).toBe('http://a.com/i.png');
    });
});

describe('Rule values', () => {
    it('comma lists have values of each item', () => {
        const rule = new Rule('box-shadow', '0 1px red, 0 2px blue');
        expect(rule.value).toEqual(['0 1px red', '0 2px blue']);
        expect(rule.values).toEqual([
            [{ value: 0, unit: 'NO_UNIT' }, { value: 1, unit: 'PIXELS' }, { value: 'red', unit: 'NO_UNIT' }],
            [{ value: 0, unit: 'NO_UNIT' }, { value: 2, unit: 'PIXELS' }, { value: 'blue', unit: 'NO_UNIT' }],
        ]);
    });

    it('strings with spaces are one value', () => {
        expect(new Rule('font-family', '"Open Sans", Arial').value).toEqual(['"Open Sans"', 'Arial']);
        expect(new Rule('grid-template-areas', '"a b" "c d"').values.map(v => v.value)).toEqual(['"a b"', '"c d"']);
    });

    it('functions (many, nested, url with spaces)', () => {
        const transform = new Rule('transform', 'translate(10px, 20px) rotate(45deg)');
        expect(transform.value.map(f => [f.name, f.value])).toEqual([['translate', ['10px', '20px']], ['rotate', '45deg']]);
        expect(transform.values.map(v => v.value)).toEqual(['translate', 'rotate']);

        const fallback = new Rule('color', 'var(--a, var(--b, red))');
        expect(fallback.value[0].value[1].name).toBe('var');
        expect(fallback.value[0].value[1].value).toEqual(['--b', 'red']);

        expect(new Rule('background', 'url("a b.png") no-repeat').value[0].value).toBe('"a b.png"');
    });

    it('!important only at the end', () => {
        expect(new Rule('color', 'red ! important').isImportant).toBe(true);
        expect(new Rule('content', '"hi!"').isImportant).toBe(false);
        expect(new Rule('content', '"hi!"').value).toBe('"hi!"');
    });

    it('numbers and units', () => {
        expect(new Rule('width', '10PX').values).toEqual([{ value: 10, unit: 'PIXELS' }]);
        expect(new Rule('margin', '0px').values).toEqual([{ value: 0, unit: 'PIXELS' }]);
        expect(new Rule('color', '#000').values).toEqual([{ value: '#000', unit: 'NO_UNIT' }]);
    });
});

describe('Selectors', () => {
    it('commas inside :is() and spaces inside attributes', () => {
        expect(new Stylesheet(':is(.a, .b) p { color: red }').blocks[0].selectors.map(s => s.name)).toEqual([':is(.a, .b) p']);
        expect(new Selector('a[title="x y"]').hasCombiner).toBe(false);
    });

    it('type by the first character', () => {
        expect(new Selector('a:hover').type).toBe('HTMLSelector');
        expect(new Selector('h1').type).toBe('HTMLSelector');
        expect(new Selector('::before').type).toBe('PseudoElementSelector');
        expect(new Selector(':root').type).toBe('PseudoSelector');
        expect(new Selector('&:hover').type).toBe('NestingSelector');
        expect(new Selector('50%').type).toBe('PercentageSelector');
    });

    it('pseudos of any selector', () => {
        expect(new Selector('a:hover').pseudo).toEqual({ name: ':hover', type: 'PseudoClass' });
        expect(new Selector('#id.class:hover').pseudo.name).toBe(':hover');
        expect(new Selector('li:nth-child(2n+1)').pseudo).toEqual({ name: ':nth-child', value: '2n+1', type: 'PseudoClass' });
        expect(new Selector('a:hover::before').pseudo.map(p => p.type)).toEqual(['PseudoClass', 'PseudoElement']);
        expect(new Selector('.btn@click').pseudo.type).toBe('PseudoEvent');
    });
});

describe('Statments', () => {
    it('@media with `or` and range', () => {
        const or = new Stylesheet('@media (min-width: 1px) or (orientation: portrait) { .a { color: red } }').statments.medias[0];
        expect(or.queries.map(q => q.rules.map(r => r.prop))).toEqual([['min-width'], ['orientation']]);

        const range = new Stylesheet('@media (400px <= width <= 700px) { .a { color: red } }').statments.medias[0];
        expect(range.queries[0].rules.map(r => [r.prop, r.value])).toEqual([['min-width', '400px'], ['max-width', '700px']]);
    });

    it('@media `not` and `only`', () => {
        const media = new Stylesheet('@media only screen and (min-width: 1px), not print { .a { color: red } }').statments.medias[0];
        expect(media.queries.map(q => [q.types, q.only, q.not])).toEqual([[['screen'], true, false], [['print'], false, true]]);
    });

    it('@container with range', () => {
        const container = new Stylesheet('@container (width > 300px) { .a { color: red } }').statments.containers[0];
        expect(container.conditions.map(r => [r.prop, r.value])).toEqual([['min-width', '300px']]);
    });

    it('@import with layer and supports', () => {
        const [ rule ] = new Stylesheet('@import url("a.css") layer(base) supports(display: grid) screen;').statments.imports;
        expect(rule.url).toBe('url("a.css")');
        expect(rule.layer).toBe('base');
        expect(rule.supports).toBe('display: grid');
        expect(rule.where).toEqual(['screen']);
    });

    it('statments with strings containing braces', () => {
        const style = new Stylesheet('@media screen { .a { content: "}" } } .b { color: red }');
        expect(style.statments.medias[0].blocks.map(b => b.query)).toEqual(['.a']);
        expect(style.blocks.map(b => b.query)).toEqual(['.b']);
    });
});
