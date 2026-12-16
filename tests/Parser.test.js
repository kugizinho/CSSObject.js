import Stylesheet from '../CSSObject/parser/Stylesheet';
import { tokenize } from '../CSSObject/parser/Tokenizer';
import MediaRule from '../CSSObject/rules/MediaRule';
import FontfaceRule from '../CSSObject/rules/FontfaceRule';
import KeyframeRule from '../CSSObject/rules/KeyframeRule';

describe('Tokenizer', () => {
    const { nodes, comments, lineOf } = tokenize(`/* a */
.card { color: red; /* b */ &:hover { content: "};" } }
@media screen { .x { y: z } }
@import "a.css";`);

    it('tree of rules, at-rules, declarations and comments with positions', () => {
        expect(nodes.map(n => n.type)).toEqual(['comment', 'rule', 'atrule', 'atrule']);
        const card = nodes[1];
        expect(card.prelude.trim()).toBe('.card');
        expect(card.children.map(n => n.type)).toEqual(['declaration', 'comment', 'rule']);
        expect(card.children[2].children[0].text.trim()).toBe('content: "};"');
        expect(nodes[2].children[0].prelude.trim()).toBe('.x');
        expect(nodes[3].children).toBe(null);
        expect(nodes.map(n => n.line)).toEqual([1, 2, 3, 4]);
    });

    it('comments with lines and positions', () => {
        expect(comments.map(c => [c.text, c.line])).toEqual([[' a ', 1], [' b ', 2]]);
        expect(lineOf(comments[1].start)).toBe(2);
    });
});

describe('Data classes', () => {
    it('statements are built with (prelude, content)', () => {
        const media = new MediaRule('screen', { blocks: [] });
        expect(media.query).toBe('screen');
        expect(media.queries[0].types).toEqual(['screen']);
        expect(new KeyframeRule(' fade ').name).toBe('fade');
    });

    it('parse() can be called again', () => {
        const style = new Stylesheet('a { color: red }');
        style.parse('b { color: blue } @media print { c { d: e } }');
        style.parse('b { color: blue } @media print { c { d: e } }');
        expect(style.blocks.map(b => b.query)).toEqual(['b']);
        expect(style.statements.medias.length).toBe(1);
        expect(style.variables).toEqual([]);
    });

    it('methods are not hidden by properties', () => {
        const style = new Stylesheet('.btn:hover { a: b }');
        expect(typeof style.parse).toBe('function');
        expect(style.baseSelector('.btn:hover')).toBe('.btn');
        expect(Array.isArray(style.statements.medias)).toBe(true);
    });
});

describe('@font-face', () => {
    it('without font-family the name is null', () => {
        const [ font ] = new Stylesheet('@font-face { src: url(a.woff2) }').statements.fontfaces;
        expect(font).toBeInstanceOf(FontfaceRule);
        expect(font.name).toBe(null);
        expect(font.rules[0].prop).toBe('src');
    });
});

describe('@media', () => {
    const media = css => new Stylesheet(`@media ${css} { a { b: c } }`).statements.medias[0];

    it('only all, print and screen are current types', () => {
        expect(media('screen').queries[0].deprecated).toBeUndefined();
        const speech = media('speech').queries[0];
        expect(speech.types).toEqual(['speech']);
        expect(speech.deprecated).toBe(true);
        expect(media('tv, print').queries.map(q => q.deprecated)).toEqual([true, undefined]);
    });

    it('boolean features and custom media are rules without value', () => {
        const [ hover, narrow ] = media('(hover) and (--narrow)').queries[0].rules;
        expect([hover.prop, hover.value]).toEqual(['hover', null]);
        expect([narrow.prop, narrow.value]).toEqual(['--narrow', null]);
    });

    it('custom media references its @custom-media', () => {
        const style = new Stylesheet('@custom-media --narrow (max-width: 30em); @media (--narrow) { a { b: c } } @media (--wide) { }');
        const [ custom ] = style.statements.custommedias;
        const [ narrow, wide ] = style.statements.medias.map(m => m.queries[0].rules[0]);
        expect(narrow.references.customMedia).toBe(custom);
        expect(wide.references.customMedia).toBe(null);
        expect(custom.references.usages).toEqual([narrow]);
    });

    it('at-rules inside @media are statements of the media', () => {
        const [ m ] = new Stylesheet('@media screen { a { b: c } @supports (display: grid) { .g { display: grid } } }').statements.medias;
        expect(m.blocks.map(b => b.query)).toEqual(['a']);
        expect(m.statements.supports[0].blocks[0].query).toBe('.g');
        expect(m.statements.supports[0].references.blocks[0].query).toBe('.g');
    });
});

describe('Comments of nested at-rules', () => {
    it('link to the resolved blocks', () => {
        const style = new Stylesheet('.card { @media (x) { /* t */ .t { a: b } } }');
        const [ comment ] = style.comments;
        const media = style.blocks[0].statements.medias[0];
        expect(comment.references.block).toBe(media.blocks[0]);
        expect(media.blocks[0].query).toBe('.card .t');
        expect(comment.references.statement).toBe(media);
    });

    it('comments are in document order', () => {
        const style = new Stylesheet('/* a */ /* b */ .x { }');
        expect(style.blocks[0].references.comments.map(c => c.comment)).toEqual(['a', 'b']);
    });
});

describe('Malformed css', () => {
    it('stray `}` and unterminated blocks do not throw', () => {
        expect(() => new Stylesheet('} a { b: c } } d { e: f')).not.toThrow();
        expect(new Stylesheet('} a { b: c } } d { e: f').blocks.map(b => b.query)).toEqual(['a', 'd']);
    });

    it('unterminated comment goes to the end', () => {
        const style = new Stylesheet('a { b: c } /* open');
        expect(style.comments[0].text).toBe(' open');
        expect(style.blocks.length).toBe(1);
    });
});
