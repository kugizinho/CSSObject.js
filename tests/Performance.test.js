import Stylesheet from '../CSSObject/parser/Stylesheet';

/**
 * * a big css (~300KB, 6000 blocks, 6200 comments, 200 variables)
 * 1.7.5 took ~9s (block x block comparison and line recount), 1.7.6 takes ~0.4s
 * the limit is generous for slow machines, it fails only if a quadratic step comes back
 */
const synthetic = (n = 3000) => {
    let css = ':root {\n';
    for (let i = 0; i < 200; i++) css += `  --v${i}: ${i}px; /* var ${i} */\n`;
    css += '}\n';
    for (let i = 0; i < n; i++) {
        const c = `.c${i % 500}`;
        css += `/* block ${i} */\n${c} {\n  margin: var(--v${i % 200});\n  color: red; /* inline */\n}\n${c}:hover { color: blue; }\n`;
    }
    return css;
};

describe('Performance', () => {
    it('parses a big css with references in less than 4s', () => {
        const start = Date.now();
        const style = new Stylesheet(synthetic());
        const time = Date.now() - start;

        expect(style.blocks.length).toBe(6001);
        expect(style.comments.length).toBe(6200);
        expect(style.blocks[1].references.pseudos.length).toBe(6);
        expect(style.variables[0].references.usages.length).toBe(15);
        expect(time).toBeLessThan(4000);
    });

    it('lines of comments are right in a big css', () => {
        const style = new Stylesheet(synthetic(10));
        expect(style.comments[200].line).toBe(203);
        expect(style.comments[201].line).toBe(206);
    });
});
