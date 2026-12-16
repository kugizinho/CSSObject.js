import Stylesheet from '../CSSObject/parser/Stylesheet';

const css = `@charset "UTF-8";
/* tema */
:root {
  --main: red; /* cor principal */
  --gap: 10px;
}
/* botão
   multilinha */
.btn { color: var(--main); margin: calc(var(--gap) * 2) 0; }
.btn:hover { color: blue; }
.btn {
  /* espaço interno */
  padding: 4px;
}
.btn@click { color: gold; }
/* animação */
@keyframes pulse {
  from { opacity: 0; }
  to { opacity: 1; }
}
@media (max-width: 500px) {
  /* mobile */
  .btn { --main: green; }
}
`;

const style = new Stylesheet(css);
const [root, btn, hover, btn2, click] = style.blocks;
const media = style.statements.medias[0];
const mediaBtn = media.blocks[0];
const keyframe = style.statements.keyframes[0];
const comment = text => style.comments.find(c => c.comment == text);

describe('CommentBlock', () => {
    it('reads single, inline and multiline comments', () => {
        expect(style.comments.map(c => [c.comment, c.line])).toEqual([
            ['tema', 2],
            ['cor principal', 4],
            ['botão multilinha', [7, 8]],
            ['espaço interno', 12],
            ['animação', 16],
            ['mobile', 22],
        ]);
    });

    it('removes multiline comments from the parsed css', () => {
        expect(btn.query).toBe('.btn');
    });
});

describe('Reference to commentBlock', () => {
    it('links a comment outside blocks to the next block', () => {
        expect(comment('tema').references.block).toBe(root);
        expect(comment('botão multilinha').references.block).toBe(btn);
        expect(btn.references.comments).toEqual([comment('botão multilinha')]);
    });

    it('links a trailing comment to the rule of the same line', () => {
        const rule = root.rules.find(r => r.prop == '--main');
        expect(comment('cor principal').references.rule).toBe(rule);
        expect(rule.references.comments).toEqual([comment('cor principal')]);
    });

    it('links a comment inside a block to the next rule', () => {
        expect(comment('espaço interno').references.rule).toBe(btn2.rules[0]);
        expect(comment('espaço interno').references.block).toBe(btn2);
    });

    it('links a comment to the next statement', () => {
        expect(comment('animação').references.statement).toBe(keyframe);
        expect(keyframe.references.comments).toEqual([comment('animação')]);
    });

    it('links a comment inside a statement to its block', () => {
        expect(comment('mobile').references.block).toBe(mediaBtn);
        expect(comment('mobile').references.statement).toBe(media);
    });
});

describe('Reference to blocks of statements', () => {
    it('blocks know their statement and statements know their blocks', () => {
        expect(mediaBtn.references.statement).toBe(media);
        expect(media.references.blocks).toEqual([mediaBtn]);
        expect(keyframe.blocks.every(b => b.references.statement == keyframe)).toBe(true);
        expect(btn.references.statement).toBeNull();
    });

    it('rules know their block and statement', () => {
        expect(mediaBtn.rules[0].references.block).toBe(mediaBtn);
        expect(mediaBtn.rules[0].references.statement).toBe(media);
    });
});

describe('Reference to variable', () => {
    const [main, gap, mainMedia] = style.variables;

    it('variables know where they are declared', () => {
        expect(main.references.block).toBe(root);
        expect(main.references.rule).toBe(root.rules[0]);
        expect(mainMedia.references.statement).toBe(media);
    });

    it('rules know the variables they use, closest declaration first', () => {
        const color = btn.rules.find(r => r.prop == 'color');
        const margin = btn.rules.find(r => r.prop == 'margin');
        expect(color.references.variables).toEqual([main, mainMedia]);
        expect(margin.references.variables).toEqual([gap]);
        expect(btn.references.variables).toEqual([main, mainMedia, gap]);
    });

    it('variables know their usages', () => {
        expect(main.references.usages).toEqual([btn.rules[0]]);
        expect(gap.references.usages).toEqual([btn.rules[1]]);
    });
});

describe('References of blocks "repeated" with pseudo', () => {
    it('finds repeated blocks', () => {
        expect(btn.references.repeated).toEqual([btn2, mediaBtn]);
        expect(btn2.references.repeated).toEqual([btn, mediaBtn]);
    });

    it('finds pseudo blocks of a base block (pseudo class and pseudo event)', () => {
        expect(btn.references.pseudos).toEqual([hover, click]);
        expect(hover.references.base).toEqual([btn, btn2, mediaBtn]);
        expect(click.references.base).toEqual([btn, btn2, mediaBtn]);
    });

    it('ignores keyframe selectors', () => {
        expect(keyframe.blocks[0].references.repeated).toEqual([]);
    });

    it('baseSelector removes trailing pseudos only', () => {
        expect(style.baseSelector('.a:hover::before')).toBe('.a');
        expect(style.baseSelector('li:not(.x)@keydown(Enter)')).toBe('li');
        expect(style.baseSelector('a:hover span')).toBe('a:hover span');
    });
});

describe('JSON output', () => {
    it('references are not enumerable, so JSON keeps working', () => {
        expect(() => JSON.stringify(style)).not.toThrow();
        expect(Object.keys(btn)).toEqual(['query', 'selectors', 'rules']);
    });
});

describe('References with nested statements', () => {
    const nested = new Stylesheet(`@supports (display: grid) {
  /* dentro */
  @media (min-width: 1px) { .a { color: red; } }
}
/* fora */
@media print { .a { color: blue; } }
`);
    const inner = nested.statements.supports[0].statements.medias[0];
    const outer = nested.statements.medias[0];

    it('a comment inside a group links to the nested statement, not the next one outside', () => {
        expect(nested.comments[0].references.statement).toBe(inner);
        expect(nested.comments[1].references.statement).toBe(outer);
    });

    it('blocks of nested statements are repeated with outside blocks', () => {
        expect(inner.blocks[0].references.repeated).toContain(outer.blocks[0]);
        expect(outer.blocks[0].references.repeated).toContain(inner.blocks[0]);
    });
});
