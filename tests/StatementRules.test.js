import Stylesheet from '../CSSObject/parser/Stylesheet';
import StatementRule from '../CSSObject/rules/groups/StatementRule';
import GroupRule from '../CSSObject/rules/groups/GroupRule';
import ConditionalGroupRule from '../CSSObject/rules/groups/ConditionalGroupRule';
import DescriptorsRule from '../CSSObject/rules/groups/DescriptorsRule';
import MediaRule from '../CSSObject/rules/MediaRule';
import FontfaceRule from '../CSSObject/rules/FontfaceRule';
import CharsetRule from '../CSSObject/rules/CharsetRule';
import ImportRule from '../CSSObject/rules/ImportRule';

const style = new Stylesheet(`
@charset "UTF-8";
@namespace svg url(http://www.w3.org/2000/svg);
@custom-media --narrow (max-width: 30em);
@layer reset, theme;
@layer theme { .btn { color: red; } }
@supports (display: grid) and (not (display: inline-grid)) {
  .grid { display: grid; }
  @media (min-width: 600px) { .grid { gap: 2rem; } }
}
@supports selector(:has(a)) { .x { color: blue; } }
@container sidebar (min-width: 400px) { .card { padding: 1rem; } }
@scope (.card) to (.content) { img { border: 1px solid; } }
@starting-style { .modal { opacity: 0; } }
@document url-prefix(http://a.com), domain(b.com) { body { color: red; } }
@property --size { syntax: "<length>"; inherits: false; initial-value: 0px; }
@counter-style thumbs { system: cyclic; symbols: "*"; }
@page :first { margin: 1in; @top-center { content: "Capa"; } }
@font-palette-values --dark { font-family: Bixa; base-palette: 1; }
@position-try --top { position-area: top; }
@view-transition { navigation: auto; }
@color-profile --swop { src: url(swop.icc); }
@function --double(--n <number>) returns <number> { result: calc(var(--n) * 2); }
@font-feature-values Font One, "Other" { font-display: swap; @styleset { nice-style: 12; } }
@media screen { .m { color: red; } }
@font-face { font-family: A; src: url(a.woff); }
.top { color: black; }
`);
const st = style.statements;

describe('Base classes (rules/groups)', () => {
    it('every rule extends the base class of its type', () => {
        [st.namespaces, st.custommedias, st.charsets].flat()
            .forEach(r => expect(r).toBeInstanceOf(StatementRule));
        [st.layers, st.scopes, st.startingstyles].flat()
            .forEach(r => expect(r).toBeInstanceOf(GroupRule));
        [st.supports, st.containers, st.documents, st.medias].flat()
            .forEach(r => expect(r).toBeInstanceOf(ConditionalGroupRule));
        [st.properties, st.counterstyles, st.pages, st.fontpalettevalues, st.positiontries,
            st.viewtransitions, st.colorprofiles, st.functions, st.fontfeaturevalues, st.fontfaces].flat()
            .forEach(r => expect(r).toBeInstanceOf(DescriptorsRule));
    });

    it('legacy rules keep their classes', () => {
        expect(st.medias[0]).toBeInstanceOf(MediaRule);
        expect(st.fontfaces[0]).toBeInstanceOf(FontfaceRule);
        expect(st.charsets[0]).toBeInstanceOf(CharsetRule);
        expect(new ImportRule('a.css')).toBeInstanceOf(StatementRule);
    });

    it('statements are removed from the top-level blocks', () => {
        expect(style.blocks.map(b => b.query)).toEqual(['.top']);
    });
});

describe('Statements', () => {
    it('@namespace', () => {
        expect(st.namespaces[0]).toEqual({ prefix: 'svg', url: 'http://www.w3.org/2000/svg' });
    });

    it('@custom-media', () => {
        expect(st.custommedias[0]).toEqual({ name: '--narrow', query: '(max-width: 30em)' });
    });
});

describe('Groups', () => {
    it('@layer (statement and block forms)', () => {
        expect(st.layers[0].names).toEqual(['reset', 'theme']);
        expect(st.layers[0].blocks).toEqual([]);
        expect(st.layers[1].names).toEqual(['theme']);
        expect(st.layers[1].blocks[0].query).toBe('.btn');
    });

    it('@scope', () => {
        expect(st.scopes[0].root).toBe('.card');
        expect(st.scopes[0].limit).toBe('.content');
        expect(st.scopes[0].blocks[0].query).toBe('img');
    });

    it('@starting-style', () => {
        expect(st.startingstyles[0].blocks[0].query).toBe('.modal');
    });
});

describe('Conditional groups', () => {
    it('@supports with conditions and nested @media', () => {
        const [ grid, has ] = st.supports;
        expect(grid.conditions.map(c => [c.prop, c.value])).toEqual([['display', 'grid'], ['display', 'inline-grid']]);
        expect(grid.blocks.map(b => b.query)).toEqual(['.grid']);
        expect(grid.statements.medias[0].query).toBe('(min-width: 600px)');
        expect(has.selectors).toEqual([':has(a)']);
    });

    it('@container with name', () => {
        expect(st.containers[0].name).toBe('sidebar');
        expect(st.containers[0].condition).toBe('(min-width: 400px)');
        expect(st.containers[0].conditions[0].values).toEqual([{ type: 'value', value: 400, unit: 'px', unitType: 'PIXELS' }]);
    });

    it('@document', () => {
        expect(st.documents[0].conditions).toEqual([
            { type: 'url-prefix', value: 'http://a.com' },
            { type: 'domain', value: 'b.com' },
        ]);
    });
});

describe('Descriptors', () => {
    it('@property', () => {
        expect(st.properties[0].name).toBe('--size');
        expect(st.properties[0].descriptor('inherits')).toBe('false');
    });

    it('@page with margin at-rules', () => {
        expect(st.pages[0].selector).toBe(':first');
        expect(st.pages[0].descriptor('margin')).toBe('1in');
        expect(st.pages[0].atrules[0].type).toBe('top-center');
    });

    it('@function with parameters and return', () => {
        const fn = st.functions[0];
        expect(fn.name).toBe('--double');
        expect(fn.parameters).toEqual([{ name: '--n', type: '<number>' }]);
        expect(fn.returns).toBe('<number>');
    });

    it('@font-feature-values with nested at-rules', () => {
        const ffv = st.fontfeaturevalues[0];
        expect(ffv.families).toEqual(['Font One', 'Other']);
        expect(ffv.descriptor('font-display')).toBe('swap');
        expect(ffv.atrules[0].type).toBe('styleset');
    });

    it('other descriptors at-rules', () => {
        expect(st.counterstyles[0].name).toBe('thumbs');
        expect(st.fontpalettevalues[0].descriptor('base-palette')).toBe('1');
        expect(st.positiontries[0].name).toBe('--top');
        expect(st.viewtransitions[0].descriptor('navigation')).toBe('auto');
        expect(st.colorprofiles[0].name).toBe('--swop');
    });
});

describe('References with the new statements', () => {
    it('blocks of groups know their statement', () => {
        expect(st.supports[0].blocks[0].references.statement).toBe(st.supports[0]);
        expect(st.layers[1].blocks[0].references.statement).toBe(st.layers[1]);
    });

    it('JSON output works', () => {
        expect(() => JSON.stringify(style)).not.toThrow();
    });
});

describe('Vendor prefixes', () => {
    const vendor = new Stylesheet(`/* anim */
@-webkit-keyframes fade { from { opacity: 0 } to { opacity: 1 } }
@keyframes fade { from { opacity: 0 } to { opacity: 1 } }
@-moz-document url-prefix() { .a { color: red } }
@-o-keyframes spin { to { transform: rotate(1turn) } }
.b { color: blue }`);

    it('prefixed at-rules are read as the at-rule, with the vendor', () => {
        expect(vendor.statements.keyframes.map(k => [k.name, k.vendor])).toEqual([
            ['fade', '-webkit-'], ['fade', undefined], ['spin', '-o-'],
        ]);
        expect(vendor.statements.documents[0].vendor).toBe('-moz-');
        expect(vendor.statements.documents[0].blocks[0].query).toBe('.a');
    });

    it('vendor only exists when there is a prefix', () => {
        expect(Object.keys(vendor.statements.keyframes[1])).not.toContain('vendor');
    });

    it('prefixed at-rules are not blocks anymore', () => {
        expect(vendor.blocks.map(b => b.query)).toEqual(['.b']);
    });

    it('comments link to prefixed at-rules', () => {
        expect(vendor.comments[0].references.statement).toBe(vendor.statements.keyframes[0]);
    });
});
