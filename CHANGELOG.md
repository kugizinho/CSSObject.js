# Changelog
CSSObject.js: A parser CSS in javascript vanilla

## [Unreleased] - 1.7.11 Example

### Changed (breaking)
- `Rule.isImportant` -> `Rule.important` (like the other booleans: `nesting`, `nested`, `deprecated`)
- `Rule.mapped` -> `Rule.fields`
- `unitType` -> `metric` (`{ value: 10, unit: 'px', metric: 'PIXELS' }`)
- `FunctionRule` has the same format of `Rule`: `values` are the items inside the function (as written)
  and `fields` the parts with names, only for the functions in `IFunctionMapper`;
  the special cases of 1.7.10 were removed: `values.arguments` (unknown functions), `values.expression` (`calc`),
  `values.fallback` (`var()`, now `values` is the fallback) and `values.url` (`url()`, now a string item)

### Changed
- `example/example.css` with every case of the project (the original content is the same, the new cases are after it):
  variables with fallback, selectors (compounds, `:is`, `:where`, `:has`), repeated selectors and pseudos,
  css nesting (with `@media` inside), values (1 to 4 values, slash, by type, layers), functions
  (colors, transforms, math, gradients), `!important`, the 22 at-rules, unknown at-rule,
  pseudo-events (`@click`, `@dblclick`, `@keydown(Enter)`) and a block without selector (warning)
- `example/index.html` uses the "Full Usage Mode" (`main.js`, source code) until the bundle
  `cssobject.js` is built again in the release (the bundle of 1.6.1 can't read the new cases)

### Added
- `Rule.mapped` for `box-shadow` (layers: inset, x, y, blur, spread, color) and `text-shadow` (x, y, blur, color)
- function formats: `POINTS` (`polygon`), `SHAPE_AT` (`circle`, `ellipse`), `INSET` (`inset` with `round`),
  `COLOR_MIX`, `MATRIX` (6 values) and `MATRIX_3D` (16 values, 4 rows), `IMAGE_SET`, `LINEAR_EASING` (`linear()`),
  `ANCHOR` (`anchor`, `anchor-size`), `COUNTER` (`counter`, `counters`), `LIGHT_DARK`, `ENV`; `fit-content` in `SINGLE`
- math functions `sin`, `cos`, `tan`, `asin`, `acos`, `atan`, `atan2`, `pow`, `sqrt`, `hypot`, `log`, `exp`
  read `+ - *` as operators (only `values`, like `calc`)
- `Value.spread` (css rule of 1 to 4 values), used by `PropertyMapper` and `FunctionMapper`
- test of `example.css`: fails if the example stops covering a case
- `package.json` version follows the tags from now on (`1.7.11`); publishing is still only in the release

## [Unreleased] - 1.7.10 Values

### Changed (breaking)
- `Rule.value` is always the text, as written (without `!important`);
  before it could be a string, a list or `FunctionRule`
- `Rule.values` are the items with type (`ValueRule` / `FunctionRule`):
  `unit` is the written unit (`px`) and `unitType` the name in `IUnit` (`PIXELS`);
  before `{ value, unit: 'PIXELS' }` and lists of lists for commas
- `FunctionRule`: `type`, `name`, `value` (text) and `values` with the parts with names
  (`rgb` -> r, g, b, alpha; `translate` -> x, y; ...); `var()` is `type: 'variable'`
- `VariableRule.value` is always the text
- `utils/Text.js` is the class `Text` (`Text.splitSafe`, `Text.normalize`, `Text.brackets`)
- `parser/` files of 1.7.9 are classes again, like the rest of the project:
  `new Tokenizer(css)`, `new Builder(css)`, `new References(sheet, builder)`,
  `Statements.RULES`, `Statements.of(name)`, `Statements.empty()`

### Added
- `ValueParser`: reads a value char by char -> items with type
  (`value`, `keyword`, `string`, `operator`, `function`, `variable`)
- `Rule.mapped` and `PropertyMapper` (`enums/IValueMapper.js`): parts with names of shorthands,
  by format (`BOX`, `CORNERS`, `START_END`, `ROW_COLUMN`, `X_Y`, `ALIGN_JUSTIFY`, `SLASH_START_END`,
  `SLASH_AREA`, `SLASH_RATIO`) or by type in any order (`font`, `border`, `outline`, `transition`,
  `animation`, `background`), with the css defaults (`grid-column: 3` -> end `auto`, `grid-area: a` -> `a` x4)
- `FunctionMapper` (`enums/IFunctionMapper.js`): colors (new and old syntax), `color()`, transforms,
  `clamp`, `minmax`, `repeat`, `cubic-bezier`, `steps`, `min`/`max`, `calc` (expression), gradients
  (linear, radial with shape/size/position, conic), `drop-shadow`, `rotate3d`, `rect`, `format`, `local`
- `ValueRule`, `utils/Value.js` (class `Value`)

### Fixed
- `/` without spaces (`16px/1.5`, `4/3`) was one value
- `font: 16px/1.5 Arial, sans-serif` was cut at the comma (`values` had `undefined`)
- numbers inside functions were text (`'10px'`), now `value` + `unit` + `unitType`
- function names are case-insensitive (`RGBA(...)`)
- variable references also inside function fallbacks (`rgb(var(--r, 0) 0 0)`)

## [Unreleased] - 1.7.9 Statement

### Changed (breaking)
- names fixed, without aliases: `statments` -> `statements` (Stylesheet, blocks and groups),
  `statment` -> `statement` (references and VariableRule), `ICSSStatments` -> `ICSSStatements`,
  `IStatmentType` -> `IStatementType`, `StatmentRule` -> `StatementRule`, `QuerieRule` -> `QueryRule`
- `local()` without the `all` parameter (use the promise, see below)
- `ICSS.SPLIT_SAFE` and `ICSS.NORMALIZE` moved to `utils/Text.js` (`splitSafe`, `normalize`, `brackets`);
  `ICSS` and `ICSSStatements` are only data now (no functions, no `DELIMITER`)

### Changed
- one tokenizer (`parser/Tokenizer.js`): the css is read once into a tree with positions
  (rules, at-rules, declarations, comments); the `Builder` makes the objects from the tree
- the objects are plain data classes built with `(prelude, content)`, the parser isn't part of them
  (no mixins, no setters as constructors); `Stylesheet` is a data class with `parse()`
- `@charset`, `@import`, `@media`, `@keyframes` and `@font-face` built like the other at-rules
- comment references use the tree positions (no second read of the css);
  `block.references.comments` in document order
- `CSSObject` filters by `__accept(filename)` (same rules of `only_files`, `ignore_files`, `load_min`)
- same output (JSON) of 1.7.8 in normalize, pico, bootstrap, bulma and animate.css

### Added
- `local()` and `external()` without callback return a `Promise<Stylesheet[]>`
  (`external()` is rejected if a file can't be loaded); with callback they are chainable, as before
- `static()` without callback returns the stylesheet
- option `references` (default `true`): `new CSSObject({ references: false })` skips the references
- `@media`: at-rules inside it are `statements` of the media (ex: `@supports` inside `@media`)
- `@media`: boolean features (`(hover)`) and custom media (`(--narrow)`) are rules with value `null`;
  custom media rules reference their `@custom-media` (`rule.references.customMedia`, `usages`)
- `@media`: types other than `all`, `print` and `screen` (ex: `speech`, `tv`) have `deprecated: true`
- comments inside nested at-rules (`.card { @media { /* x */ .t { } } }`) link to the resolved blocks
- blocks without selector (`.a { { } }`, `.a { , .b { } }`, `{ }`) are skipped, like the browser,
  with a warning in `Stylesheet.warnings` (`{ line, message, query }`, not in the JSON output)
- `RepeatGroup`: one instance for each selector, shared by the blocks (`references.groups`);
  `repeated`, `base` and `pseudos` are read from the groups when accessed

### Fixed
- `parse()` twice threw an error (methods were replaced by properties with the same name)
- `@font-face` without `font-family` threw an error (now `name: null`)
- `static(null)` threw an error
- blocks without selector threw an error (`Cannot read properties of undefined (reading 'combiner')`)
- many blocks with the same selector used memory O(n²) in `references.repeated`
  (10 000 `.x` blocks: 14.7 s / 852 MB -> 0.24 s / 45 MB; 50 000 ran out of memory -> 0.75 s)
- `@media speech`, `(hover)` and `(--narrow)` gave empty queries
- `@supports` inside `@media` was read as a block
- external file names with query string or hash (`style.css?v=2`) didn't match `only_files`,
  `ignore_files` and `.min.css`
- tests mock `document.styleSheets` (were mocking the global `Object.values`)

### Removed
- `CSSParser.js`, `BlocksParser.js`, `StatmentsParser.js`, `ReferencesParser.js`, `ParserBlock.js`

## [Unreleased] - 1.7.8 Tooling

### Changed
- bundle with esbuild (one command in `package.json`, builds in milliseconds);
  same result of the webpack bundle (`CSSObject` class and `CSSObj` alias)
- tests with Vitest (same tests, `jest.` -> `vi.`); `npm audit`: 0 vulnerabilities
- dev dependencies: `esbuild`, `vitest` and `jsdom` (were Babel, webpack, Jest and plugins)
- development requires Node.js 22.22+ (the package has no dependencies)

### Removed
- `.babelrc` and `webpack.config.js`

### Added
- GitHub Actions: tests and build on Node 22 and 24, on every push and pull request
- Development section in README

## [Unreleased] - 1.7.7 Vendor Prefixes

### Added
- at-rules with vendor prefix (`@-webkit-keyframes`, `@-moz-document`, `@-o-keyframes`...)
  are read as the at-rule, with a `vendor` field (ex: `vendor: "-webkit-"`);
  `vendor` only exists when there is a prefix
- `ICSS.VENDORS`: `-webkit-`, `-moz-`, `-ms-`, `-o-`

### Fixed
- prefixed at-rules were read as blocks (ex: query `@-moz-document url-prefix()`)

## [Unreleased] - 1.7.6 Performance

### Fixed
- references of repeated blocks and pseudos compared every block with all blocks;
  now an index by selector is built once (same output)
- line of rules and comments recounted the css from the start each time;
  now the line starts are computed once
- references of variables looked for each `var()` in all variables; now an index by name

| css | 1.7.5 | 1.7.6 |
|---|---|---|
| bootstrap.css (274KB) | 2.3s | 0.35s |
| bulma.css (746KB) | 7.9s | 0.66s |

### Added
- performance test (big css must be parsed in less than 4s)

## [Unreleased] - 1.7.5 Selectors & Nesting

### Changed (breaking)
- `Selector` has a new structure: `compounds` (chain of compounds), each one with
  `combiner`, `simpleSelectors` and `pseudo` ([MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_selectors/Selector_structure))
- `Selector.type` is `SimpleSelector`, `CompoundSelector` or `ComplexSelector`;
  the type of each part (`ClassSelector`, `IDSelector`...) is in `simpleSelectors`
- `Selector.hasCombiner`, `Selector.combiner`, `Selector.selectors` and `Selector.pseudo` removed
  (`pseudo` is in each compound)

### Added
- CSS Nesting: `BlockRule.nesting`, `children`, `blocks`, `statments` (at-rules inside a block)
  and `nested`; selectors of nested blocks are resolved with the parent (`&:hover` -> `.card:hover`)
- `SimpleSelector.inherited` marks parts that came from the parent block
- `Selector.nest(parent, child)` and `ICSS.SPLIT_BLOCKS(text)` (split by blocks counting braces)
- `ISelector.SimpleSelector`, `CompoundSelector` and `ComplexSelector` (`null`, defined by structure)
- references `parent` and `children` of blocks; nested blocks in all references
- compound selectors split in simple selectors (`div#app.card[data-x]`)

### Fixed
- comments without a next block/rule are linked to their block or statment

## [Unreleased] - 1.7.3 Split Safe

### Added
- `ICSS.SPLIT_SAFE(text, separator)`: split that doesn't cut inside quotes, `(...)` and `[...]`
- `ICSS.NORMALIZE(text)`: one space between tokens, keeps spaces inside strings
- `@media` with `or` and range syntax (`(400px <= width <= 700px)` -> `min-width` / `max-width`)
- range syntax in conditional groups (`@container (width > 300px)`)
- `@import` with `layer()` and `supports()` (`ImportRule.layer`, `ImportRule.supports`)
- `exports`, `module`, `unpkg` and `jsdelivr` in `package.json` (`import CSSObject from 'cssobjectjs'`)

### Changed
- every split of the parser uses `ICSS.SPLIT_SAFE` (same order of splits)
- `Rule.values` of a comma list has the values of each item (`[[...], [...]]`)
- `Rule.values` of a function is its name (`translate(10px)` -> `translate`)
- selector type by the first character(s) (`a:hover` is `HTMLSelector`)
- webpack `^5.113` (builds on Node 17+), bundle exports `CSSObject` and `CSSObj` (no manual edit)
- tests restore `Object.values` mocks

### Fixed
- `;`, `}`, `{` and `/*` inside strings broke the parser
- spaces inside strings removed (`"a  b"` -> `"ab"`) and between values (`1px\tsolid`)
- data URI hack changed `=` and `&` of any value (`url(i.png?w=1&h=2)`, base64 padding)
- `Rule.values` of comma lists was `[null, ...]`
- `url("a b.png")`, `grid-template-areas` strings and `"Open Sans"` split by spaces
- nested functions lost structure (`var(--a, var(--b, red))`)
- `!important` detected by any `!` (`content: "hi!"`)
- units in uppercase (`10PX`) and `0px` value as string
- selectors split inside `:is(.a, .b)`, `[title="a b"]` and `:nth-child(2n+1)`
- pseudos of `a:hover`, `li::before`, `#id.class:hover`, `a:hover::before`
- option `load_min` was always `true` and checked with a wrong key (`.min.css` never loaded)
- `local()` crashed with stylesheets without `ownerNode`
- dates of 1.4.3 to 1.6.1 in this changelog (2022)

## [Unreleased] - 1.7.2 Statment Rules

### Added
- Base classes by statment type in `rules/groups`: `StatmentRule`, `GroupRule`,
  `ConditionalGroupRule` and `DescriptorsRule`
- Rule classes for every at-rule: `@namespace`, `@custom-media`, `@layer` (statment and block),
  `@scope`, `@starting-style`, `@supports`, `@container`, `@document`, `@property`,
  `@counter-style`, `@page` (with margin at-rules), `@font-palette-values`, `@position-try`,
  `@view-transition`, `@color-profile`, `@function`, `@font-feature-values`
- Nested statments inside groups (ex: `@media` inside `@supports`)
- `LIST` name of each statment in `ICSSStatments`

### Changed
- `MediaRule`, `FontfaceRule`, `CharsetRule` and `ImportRule` extend the base classes
  (same output)
- `Stylesheet.statments` has a list for every at-rule

## [Unreleased] - 1.7.1 Interfaces

### Added
- `ICSSStatments` with every at-rule of MDN (type, descriptors, nested at-rules, forms)
- `IStatmentType` enum (statment, group, conditional group, descriptors, keyframes, nested at-rules)
- `IUnit`: font-relative (local/root), viewport (sv/lv/dv), container query, angle,
  frequency, resolution and flex units
- `IMedia`: operators, media features and deprecated types/features
- `ICombiner`: column combiner (`||`), `ISelector`: nesting selector (`&`)
- `supportedStatments()`: parser reads only the statments with a parser method

### Fixed
- Unit of decimal and negative values (`1.5em`, `-4px`, `.5s`)
- Media type `braile` -> `braille`

## [Unreleased] - 1.7.0 References

### Added
- References (`references` property, not enumerable: JSON output stays the same)
  - reference to commentBlock: comments linked to the next block/statment, the rule
    of the same line (trailing comment) or the next rule inside a block
  - reference to blocks of statments: `block.references.statment` and `statment.references.blocks`
  - reference to variable: `variable.references` (`block`, `rule`, `statment`, `usages`)
    and `rule.references.variables` (closest declaration first)
  - references of blocks "repeated" with pseudo: `repeated`, `base` and `pseudos`
- `baseSelector(selector)` method (`.btn:hover@click` -> `.btn`)

### Fixed
- Multiline comments (text was the line numbers and they weren't removed from css)
- Trailing comment creating a fake comment with the rule text
- Statments parser with `} }` (spaced braces) or `@` inside blocks

## [1.6.1] - 2022-02-02

## Added
- Change static method

## [1.6.0] - 2022-02-01

## Added
- Add static method
- Add support to dataset (data-name) for local stylesheets
- options to local stylesheets (ignore_files / only_files)

## [1.5.0] - 2022-01-31

## Added
- Support to multiples pseudos
- Pseudo values to parameters
- Rule unit values


## [1.4.3] - 2022-01-28

### Changed
- ES5 support to bundle file
- Selector key TagSelector to HTMLSelector

### Added
- Support to many comments in one line

### Fixed
- Rule empty properties, values and functions


## [1.4.2] - 2021-09-12

### Changed
- indentation tab to spaces

### Added
- bundle `cssobject.js` file _(no ES5)_


## [1.4.1] - 2021-09-10

### Added
- QuerieRule to MediaRule
- FunctionRule class

### Fixed
- Rule value to multiple values


## [1.3.0] - 2021-09-05

### Added
- CSSObject: `local` and `external` methods to get stylesheets
- Rule property: `isImportant`
- Support to selector combiners
- Support to comments block
- Keyframes selectors


## [1.2.0] - 2021-08-25

### Added
- CSSParser class
- Statments rule classes:
  - ImportRule
  - FontfaceRule
  - KeyframeRule
  - MediaRule

### Removed
- CSSObject parser functions


## [1.1.0] - 2021-08-23

### Changed
- Module structure project


## [0.1.1] - 2021-08-20

### Added
- Rule class
- Selector class
- Pseudo class
- Support to data URI
