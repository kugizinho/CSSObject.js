import Stylesheet from '../CSSObject/parser/Stylesheet';
import Selector from '../CSSObject/queries/Selector';

const chain = selector => selector.compounds.map(c => [
    c.combiner,
    c.simpleSelectors.map(s => s.name + (s.inherited ? '^' : '')).join(''),
]);

describe('Selector structure (compounds)', () => {
    it('simple, compound and complex selectors', () => {
        expect(new Selector('.card').type).toBe('SimpleSelector');
        expect(new Selector('.card:hover').type).toBe('SimpleSelector');
        expect(new Selector('div.card').type).toBe('CompoundSelector');
        expect(new Selector('nav > .card').type).toBe('ComplexSelector');
    });

    it('every selector has compounds with combiner and simpleSelectors', () => {
        expect(new Selector('.card').compounds).toEqual([
            { combiner: null, simpleSelectors: [{ name: '.card', type: 'ClassSelector' }] },
        ]);
    });

    it('compound with many types', () => {
        const [ compound ] = new Selector('div#app.card-main[data-theme="dark"]').compounds;
        expect(compound.simpleSelectors).toEqual([
            { name: 'div', type: 'HTMLSelector' },
            { name: '#app', type: 'IDSelector' },
            { name: '.card-main', type: 'ClassSelector' },
            { name: '[data-theme="dark"]', type: 'AttrSelector' },
        ]);
    });

    it('chain of compounds with combiners, styled element is the last', () => {
        const selector = new Selector('nav ul > li + a ~ b || c');
        expect(selector.compounds.map(c => c.combiner)).toEqual([
            null, 'DescendantSelector', 'ChildSelector', 'AdjacentSibling', 'GeneralSibling', 'ColumnCombiner',
        ]);
        expect(selector.compounds.at(-1).simpleSelectors[0].name).toBe('c');
    });

    it('pseudo belongs to its compound', () => {
        const selector = new Selector('a:hover > b@click');
        expect(selector.compounds[0].pseudo.name).toBe(':hover');
        expect(selector.compounds[1].pseudo.type).toBe('PseudoEvent');
    });

    it('combiners inside attributes, brackets and quotes are not combiners', () => {
        expect(new Selector("input[class~='a b']:checked ~ div").compounds.length).toBe(2);
        expect(new Selector(':is(.a > .b)').compounds.length).toBe(1);
    });

    it('ISelector declares Simple, Compound and Complex with null', () => {
        const ISelector = require('../CSSObject/enums/ISelector').default;
        expect(ISelector.SimpleSelector).toBeNull();
        expect(ISelector.CompoundSelector).toBeNull();
        expect(ISelector.ComplexSelector).toBeNull();
    });
});

describe('Selector.nest', () => {
    const parent = new Selector('.card');

    it('`&` joins the parent in the same compound', () => {
        const s = Selector.nest(parent, '&:hover');
        expect(s.name).toBe('.card:hover');
        expect(chain(s)).toEqual([[null, '.card^']]);
        expect(s.compounds[0].pseudo.name).toBe(':hover');
    });

    it('without `&` the parent is the ancestor', () => {
        expect(chain(Selector.nest(parent, '.title'))).toEqual([[null, '.card^'], ['DescendantSelector', '.title']]);
        expect(chain(Selector.nest(parent, '> .icon'))).toEqual([[null, '.card^'], ['ChildSelector', '.icon']]);
    });

    it('`&` in the end and in the middle', () => {
        expect(chain(Selector.nest(parent, '.dark &'))).toEqual([[null, '.dark'], ['DescendantSelector', '.card^']]);
        expect(chain(Selector.nest(parent, '&.active .x'))).toEqual([[null, '.card^.active'], ['DescendantSelector', '.x']]);
    });

    it('complex parent', () => {
        const s = Selector.nest(new Selector('nav .card'), '&:hover');
        expect(s.name).toBe('nav .card:hover');
        expect(chain(s)).toEqual([[null, 'nav^'], ['DescendantSelector', '.card^']]);
    });
});

describe('CSS Nesting in blocks', () => {
    const style = new Stylesheet(`
.card {
  --gap: 4px;
  color: red;
  &:hover { margin: var(--gap); }
  .title { font-weight: bold; &::after { content: "}"; } }
  @media (min-width: 600px) { padding: 2rem; }
}
.a, .b { &:hover { color: red } }
.plain { color: green }
.card:hover { color: blue }
`);
    const [ card, list, plain, cardHover ] = style.blocks;
    const [ hover, title ] = card.blocks;

    it('parent has nesting, children (queries as written) and blocks', () => {
        expect(card.nesting).toBe(true);
        expect(card.children).toEqual(['&:hover', '.title']);
        expect(card.blocks.map(b => b.query)).toEqual(['&:hover', '.title']);
        expect(card.rules.map(r => r.prop)).toEqual(['--gap', 'color']);
    });

    it('nested block has nested, query as written and resolved selectors', () => {
        expect(hover.nested).toBe(true);
        expect(hover.query).toBe('&:hover');
        expect(hover.selectors.map(s => s.name)).toEqual(['.card:hover']);
    });

    it('nesting inside nesting', () => {
        expect(title.nesting).toBe(true);
        expect(title.blocks[0].selectors[0].name).toBe('.card .title::after');
        expect(title.blocks[0].rules[0].value).toBe('"}"');
    });

    it('parent with a selector list', () => {
        expect(list.blocks[0].selectors.map(s => s.name)).toEqual(['.a:hover', '.b:hover']);
    });

    it('at-rules inside a block are resolved with the parent', () => {
        const media = card.statments.medias[0];
        expect(media.query).toBe('(min-width: 600px)');
        expect(media.blocks[0].query).toBe('.card');
        expect(media.blocks[0].rules[0].prop).toBe('padding');
    });

    it('blocks without nesting keep the same structure', () => {
        expect(Object.keys(plain)).toEqual(['query', 'selectors', 'rules']);
    });

    it('nesting inside @media', () => {
        const media = new Stylesheet('@media print { .card { & .x { color: black } } }').statments.medias[0];
        expect(media.blocks[0].blocks[0].selectors[0].name).toBe('.card .x');
    });

    it('references between parent and children', () => {
        expect(hover.references.parent).toBe(card);
        expect(card.references.children).toEqual([hover, title]);
        expect(card.references.parent).toBeNull();
        expect(card.statments.medias[0].blocks[0].references.parent).toBe(card);
    });

    it('nested blocks in references of pseudos, repeated and variables', () => {
        expect(card.references.pseudos).toContain(hover);
        expect(hover.references.repeated).toContain(cardHover);
        expect(style.variables[0].references.usages.map(r => r.prop)).toEqual(['margin']);
    });

    it('comments inside nested blocks', () => {
        const nested = new Stylesheet('.a {\n  /* filho */\n  &:hover { color: red; }\n}');
        expect(nested.comments[0].references.block).toBe(nested.blocks[0].blocks[0]);
    });

    it('JSON output works', () => {
        expect(() => JSON.stringify(style)).not.toThrow();
    });
});
