<!-- CSSObject.js - Logo -->
<img width="80%" src="https://user-images.githubusercontent.com/22013212/132960807-2afde61b-d873-413d-834b-778918b04caf.png">

<!-- Badges -->
![GitHub code size in bytes](https://img.shields.io/github/languages/code-size/KugiHaito/CSSObject.js?style=flat-square)
![GitHub](https://img.shields.io/github/license/KugiHaito/CSSObject.js?style=flat-square)
![GitHub release (latest by date)](https://img.shields.io/github/v/release/KugiHaito/CSSObject.js?style=flat-square)
![npm](https://img.shields.io/npm/v/cssobjectjs?color=red&style=flat-square)

<!-- Title and description -->
# CSSObject.js
A Parser CSS in Javascript Vanilla

## Summary
- [Overview](#overview)
    - [Usage](#usage)
    - [Supports](#supports)
- [Structure](#structure)
    - [Project Structure](#project-structure)
    - [CSSObject Structure](#cssobject-structure)
- [Be a Contributor!](#be-a-contributor)

<!-- Overview -->
## Overview

This project was started from the idea of reading CSS files, to implement an alternative functionality, which I call Pseudo-Event for dynamic styling of elements from CSS. Initially, it was just a gists, but as the code developed, the project expanded.

### Usage

<!-- Simple Usage -->
#### Simple Usage

The fast way is using UNPKG link:

```html
<script src="https://unpkg.com/cssobjectjs@latest/cssobject.js"></script>
```

sample code:
```javascript
// normal
const cssobj = new CSSObject()

// get local stylesheets
cssobj.local(style => {
    // parsed local style!
    console.log(style)
})

// get external stylesheets
cssobj.external(style => {
    // parsed external style!
    console.log(style)
})

// static stylesheet
cssobj.static(".blob { background-color: #d7d7d7; }", style => {
  // parsed static style
  console.log(style)
})
```

or use alias `CSSObj` to **CSSObject** instance:
```javascript
// using alias
CSSObj.options({load_min: false})
  .local(style => console.log(style))
  .external(style => console.log(style))
  .static(".blob { background-color: #d7d7d7; }", style => console.log(style))
```

<!-- Usage with full code -->
Or from npm:
```javascript
import CSSObject from "cssobjectjs"
```

#### Full Usage Mode
In your html, use `type="module"` in `<script>` tag:

```html
<script src="./main.js" type="module"></script>
```

In `main.js` you can use CSSObject to get local stylesheets, styles inside `<style>` tag in your HTML, or external stylesheets _(link)_, 
see:

```javascript
import CSSObject from "CSSObject/CSSObject.js"


// instace CSSObject
let cssobj = new CSSObject()

// get local stylesheets
cssobj.local(style => {
  // parsed local style!
  console.log(style)
})

// get external stylesheets
cssobj.external(style => {
  // parsed external style!
  console.log(style)
})
```
_the external method loads the files with `fetch`, so the callback is called after a short delay..._

Without a callback, `local()` and `external()` return a **Promise** with all stylesheets
(`external()` is rejected if a file can't be loaded), and `static()` returns the stylesheet:
```javascript
const locals = await cssobj.local()       // Stylesheet[]
const externals = await cssobj.external() // Stylesheet[]
const style = cssobj.static(".blob { color: red; }") // Stylesheet
```
_with a callback, the methods return the `CSSObject` (chainable), as before_

You can use the method `.options()`, to filter stylesheets
```javascript
cssobj.options({
  load_min: false, // '.min.css' (default is `true`)
  ignore_files: [], // ignored if `only_files` not empty
  only_files: [],
  references: true, // build the `references` of each item (default is `true`)
}).external(style => {
  console.log(style)
})
```
the `options` object can also be passed in **CSSObject** constructor. Local stylesheets are filtered by
the `data-name` attribute of `<style>`; external ones by the file name, without query string (`style.css?v=2` -> `style.css`)

<!-- code supports -->
### Supports
See on table, what statements and others things this parser supports:

#### CSS At-Rules
All at-rules of [MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules) are described in `ICSSStatements` (key, list, type, descriptors and nested at-rules). Each at-rule has a rule class that extends the base class of its type (`rules/groups`):

| Statement           | Example                                                 | Type              | Supports |
|---------------------|---------------------------------------------------------|-------------------|----------|
| Charset             | `@charset <type>;`                                      | Statement         |    ✅   |
| Import              | `@import <URL> <where?>;`                               | Statement         |    ✅   |
| Namespace           | `@namespace <prefix?> <URL>;`                           | Statement         |    ✅   |
| Layer               | `@layer <name>;` / `@layer <name> { <blocks> }`         | Group             |    ✅   |
| Media Query         | `@media <query> { <blocks> }`                           | Conditional group |    ✅   |
| Supports            | `@supports <condition> { <blocks> }`                    | Conditional group |    ✅   |
| Container           | `@container <name?> <condition> { <blocks> }`           | Conditional group |    ✅   |
| Scope               | `@scope (<root>) to (<limit>) { <blocks> }`             | Group             |    ✅   |
| Starting Style      | `@starting-style { <blocks> }`                          | Group             |    ✅   |
| Keyframes           | `@keyframes <name> { <blocks> }`                        | Keyframes         |    ✅   |
| Font Face           | `@font-face { <descriptors> }`                          | Descriptors       |    ✅   |
| Font Feature Values | `@font-feature-values <family> { <at-rules> }`          | Nested at-rules   |    ✅   |
| Font Palette Values | `@font-palette-values <name> { <descriptors> }`         | Descriptors       |    ✅   |
| Counter Style       | `@counter-style <name> { <descriptors> }`               | Descriptors       |    ✅   |
| Page                | `@page <selector?> { <descriptors> }`                   | Descriptors       |    ✅   |
| Property            | `@property <name> { <descriptors> }`                    | Descriptors       |    ✅   |
| Position Try        | `@position-try <name> { <declarations> }`               | Descriptors       |    ✅   |
| View Transition     | `@view-transition { <descriptors> }`                    | Descriptors       |    ✅   |
| Color Profile       | `@color-profile <name> { <descriptors> }`               | Descriptors       |    ✅   |
| Custom Media        | `@custom-media <name> <query>;`                         | Statement         |    ✅   |
| Function            | `@function <name>(<params>) { <declarations> }`         | Descriptors       |    ✅   |
| Document            | `@document <url> { <blocks> }` _(deprecated)_           | Conditional group |    ✅   |

At-rules with vendor prefix (`@-webkit-keyframes`, `@-moz-document`...) are read as the at-rule, with a `vendor` field (ex: `vendor: "-webkit-"`).

see about this statements and others [at-rules here](https://developer.mozilla.org/en-US/docs/Web/CSS/At-rule)

#### Others
| Data URI | `data:[<media-type>];[base64],<data>` | ✅ |
| --- | --- | --- |
| Comment | `/*<text>*/` | ✅ |
| CSS Nesting | `.a { &:hover { } .b { } @media (...) { } }` | ✅ |

### Development
Requires Node.js 22.22+ (only to develop: the package has no dependencies).
```bash
npm ci          # install dev dependencies (esbuild, vitest, jsdom)
npm test        # run tests (vitest)
npm run build   # build `cssobject.js` (esbuild)
```
Tests run on every push and pull request (GitHub Actions, Node 22 and 24).

<!-- Structure Project and Folders -->
## Structure
Now, understand how the CSSObject, object class, and file and folder segments are structured

### Project Structure
First, I need to show the organization of the project

```yml
CSSObject:
  enums: # auxiliary files as interfaces
    ICombiner.js
    ICSS.js
    ICSSStatements.js
    IFunctionMapper.js # formats of function values (`rgb` -> r, g, b, alpha)
    IMedia.js
    ISelector.js
    IPseudo.js
    IStatementType.js
    IUnit.js
    IValueMapper.js # formats of property values (`margin` -> top, right, bottom, left)
  parser: # files responsible for data processing
    Tokenizer.js # css text -> tree (rules, at-rules, declarations, comments, with positions)
    Builder.js # tree -> objects (blocks, statements, variables, comments)
    Statements.js # rule class of each at-rule
    References.js # links between the objects (`references`)
    RepeatGroup.js # blocks with the same selector
    ValueParser.js # value text -> items with type (`10px auto` -> value, keyword)
    PropertyMapper.js # items -> parts with names (`Rule.fields`)
    FunctionMapper.js # function items -> parts with names (`FunctionRule.fields`)
    CommentBlock.js
    Stylesheet.js
  queries: # classes thats work of queries part
    Selector.js
    Pseudo.js
  rules: # classes thats work of rules and statements
    groups: # base classes by statement type
      StatementRule.js # `@name ...;`
      GroupRule.js # `@name { <blocks> }`
      ConditionalGroupRule.js # `@name <condition> { <blocks> }`
      DescriptorsRule.js # `@name { <descriptors> }`
    AtFunctionRule.js
    BlockRule.js
    CharsetRule.js
    ColorProfileRule.js
    ContainerRule.js
    CounterStyleRule.js
    CustomMediaRule.js
    DocumentRule.js
    FontFeatureValuesRule.js
    FontPaletteValuesRule.js
    FontfaceRule.js
    FunctionRule.js
    ImportRule.js
    KeyframeRule.js
    LayerRule.js
    MediaRule.js
    NamespaceRule.js
    PageRule.js
    PositionTryRule.js
    PropertyRule.js
    QueryRule.js
    Rule.js
    ScopeRule.js
    StartingStyleRule.js
    SupportsRule.js
    ValueRule.js
    VariableRule.js
    ViewTransitionRule.js
  utils:
    Text.js # Text.splitSafe, Text.normalize, Text.brackets
    Value.js # utilities for the items of a value (split, part, type tests)
  CSSObject.js
example.css # example css code
index.html
main.js # usage of `CSSObject.js`
```

The objects are plain data classes, built with `(prelude, content)` by the `Builder`
(ex: `new MediaRule('screen', { blocks, statements })`), the parser is not part of them.
Every file is one class, with the same name, ending with `export default`;
the tables are enums (`I...`) in `enums/`.

### CSSObject Structure
See below, the objects and their properties that are returned

- [CSSObject](#cssobject)
- [Stylesheet](#stylesheet)
  - [BlockRule](#block-rule)
  - [CommentBlock](#comment-block)
- [Rule](#rule)
  - [VariableRule](#variable-rule)
  - [FunctionRule](#function-rule)
  - [CharsetRule](#charset-rule)
  - [ImportRule](#import-rule)
  - [FontFaceRule](#font-face-rule)
  - [KeyframeRule](#keyframe-rule)
  - [MediaRule](#media-query-rule)
  - [QueryRule](#query-rule)
- [Selector](#selector)
    - [Pseudo](#pseudo)
- [References](#references)


#### CSSObject
```yml
CSSObject:
  options(options: object)
  static(text: string, callback?: function) # without callback: Stylesheet
  local(callback?: function) # without callback: Promise<Stylesheet[]>
  external(callback?: function) # without callback: Promise<Stylesheet[]>

```
callbacks functions receive a [**Stylesheet**](#stylesheet) object (one call for each stylesheet)

#### Stylesheet
```yml
Stylesheet:
  cssText: string # contains break-lines and spaces
  css: string # clean string (without break-lines and spaces)
  comments: CommentBlock[]
  blocks: BlockRule[]
  variables: VariableRule[]
  filename: string | null
  parse(cssText, filename?) # parse again (replaces the content)
  warnings: { line, message, query }[] # skipped parts, ex: block without selector (not in JSON)
  statements: { # one list for each at-rule (`LIST` in ICSSStatements)
    charsets: CharsetRule[],
    imports: ImportRule[],
    namespaces: NamespaceRule[],
    layers: LayerRule[],
    medias: MediaRule[],
    supports: SupportsRule[],
    containers: ContainerRule[],
    scopes: ScopeRule[],
    startingstyles: StartingStyleRule[],
    keyframes: KeyframeRule[],
    fontfaces: FontfaceRule[],
    fontfeaturevalues: FontFeatureValuesRule[],
    fontpalettevalues: FontPaletteValuesRule[],
    counterstyles: CounterStyleRule[],
    pages: PageRule[],
    properties: PropertyRule[],
    positiontries: PositionTryRule[],
    viewtransitions: ViewTransitionRule[],
    colorprofiles: ColorProfileRule[],
    custommedias: CustomMediaRule[],
    functions: AtFunctionRule[],
    documents: DocumentRule[],
  }
```

##### Block Rule
```yml
BlockRule:
  query: string # as written (nested block: `&:hover`)
  selectors: Selector[] # nested block: resolved with the parent (`.card:hover`)
  rules: Rule[]
  nesting?: true # has nested blocks or at-rules (css nesting)
  children?: string[] # queries of nested blocks, as written
  blocks?: BlockRule[] # nested blocks
  statements?: object # at-rules inside the block (ex: `@media`), resolved with the parent
  nested?: true # is inside another block
```

```css
.card {
  color: red;
  &:hover { color: blue; }      /* .card:hover */
  .title { font-weight: bold; } /* .card .title */
  .dark & { color: white; }     /* .dark .card */
}
```

##### Comment Block
```yml
CommentBlock:
  text: string
  comment: string # like `text` property (without break-lines and spaces)
  line: number | number[]
```

#### Rule
```yml
Rule:
  property: string
  important: boolean
  value: string # as written, without `!important`
  values: (ValueRule | FunctionRule)[] # items with type, as written
  fields?: object # parts with names, only for the properties in `IValueMapper`
  prop: string # alias to `property`
```
```js
// margin: 10px auto
{
  property: 'margin',
  important: false,
  value: '10px auto',
  values: [
    { type: 'value', value: 10, unit: 'px', metric: 'PIXELS' },
    { type: 'keyword', value: 'auto' }
  ],
  fields: { top: {10px}, right: {auto}, bottom: {10px}, left: {auto} }
}
```
`IValueMapper` formats: `BOX` (margin, padding, inset...), `CORNERS` (border-radius),
`START_END` (margin-inline...), `ROW_COLUMN` (gap), `X_Y` (overflow), `ALIGN_JUSTIFY` (place-items...),
`SLASH_START_END` (grid-row, grid-column), `SLASH_AREA` (grid-area), `SLASH_RATIO` (aspect-ratio)
and `BY_TYPE` (font, border, outline, transition, animation, background, box-shadow, text-shadow, in any order).
A shorthand with `var()` (`border: var(--b)`) has no `fields`: the variable can be the whole value.
In the code, `values` and `fields` point to the same objects (in JSON they are written in both places).

##### Value Rule
```yml
ValueRule:
  type: 'value' | 'keyword' | 'string' | 'operator'
  value: number | string
  unit?: string # only `value`: written unit (`px`, `%`, `` for numbers)
  metric?: string # only `value`: name in `IUnit` (`PIXELS`), `NO_UNIT` or `COLOR` (`#fff`)
```
`operator`: `,` `/` (always, even without spaces: `16px/1.5`), and `+` `-` `*` inside math functions.

##### Variable Rule
```yml
VariableRule: # declaration `--name: value`
  name: string
  value: string
  scope: string
  statement?: string # list of the statement where it is declared (ex: `medias`)
```

##### Function Rule
Same format of `Rule`: `value` (text), `values` (items) and `fields` (parts with names)
```yml
FunctionRule:
  type: 'function' | 'variable' # `var(--a, red)` is a variable
  name: string # function name, or variable name for `var()` (`--a`)
  value: string # as written (`rgb(255 0 0 / 50%)`)
  values: (ValueRule | FunctionRule)[] # items inside the function, as written
  fields?: object # parts with names, only for the functions in `IFunctionMapper`
```
```js
rgb(255 0 0 / 50%)  -> values: [ {255}, {0}, {0}, {/}, {50%} ],  fields: { r, g, b, alpha }
translate(10px)     -> values: [ {10px} ],                       fields: { x: {10px}, y: {0} }   // css defaults
radial-gradient(circle at center, red, blue)
                    -> fields: { shape, size, position, stops: [{ color, position }] }
calc(100% - 10px)   -> values: [ {100%}, {-}, {10px} ]           // no fields
var(--a, red)       -> values: [ {red} ]                         // the fallback, no fields
url(a.png)          -> values: [ { type: 'string', value: 'a.png' } ]
attr(data-label)    -> values: [ {data-label} ]                  // unknown: only values
polygon(evenodd, 0 0, 10px 0)        -> fields: { fill, points: [{ x, y }] }
inset(10px 20px round 5px)           -> fields: { top, right, bottom, left, round: { topLeft... } }
color-mix(in oklch, red 40%, blue)   -> fields: { space, hue, colors: [{ color, percentage }] }
counters(item, ".", decimal)         -> fields: { name, separator, style }
```
`IFunctionMapper` formats: `COLOR`, `COLOR_SPACE`, `X_Y`, `X_Y_Z`, `AXIS_ANGLE`, `RECT`, `SINGLE`, `LIGHT_DARK`, `ENV`,
`MATRIX`, `MATRIX_3D`, `POINTS`, `SHAPE_AT`, `INSET`, `COLOR_MIX`, `IMAGE_SET`, `LINEAR_EASING`, `ANCHOR`, `COUNTER`,
`CLAMP`, `MINMAX`, `REPEAT`, `CUBIC_BEZIER`, `STEPS`, `CANDIDATES`, `LINEAR_GRADIENT`, `RADIAL_GRADIENT`, `CONIC_GRADIENT`, `SHADOW`.
Math functions (`calc`, `sin`, `pow`...) and unknown functions have only `values`.

##### Charset Rule
```yml
CharsetRule:
  type: string
```

##### Import Rule
```yml
ImportRule:
  url: string
  where: string[] # may contains Rule object
  layer?: string | true # `layer` or `layer(name)`
  supports?: string # `supports(<condition>)`
```

##### Font Face Rule
```yml
FontFaceRule:
  name: string | null # `font-family` value
  rules: Rule[]
```

##### Keyframe Rule
```yml
KeyframeRule:
  name: string
  blocks: BlockRule[]
```

##### Media Query Rule
```yml
MediaRule:
  query: string
  queries: QueryRule[]
  blocks: BlockRule[]
  statements?: object # at-rules inside the media (ex: `@supports`)
```

##### Group Rules (base classes)
```yml
StatementRule: # @namespace, @custom-media, @charset, @import
  prelude: string # (or the fields of the statement)

GroupRule: # @layer, @scope, @starting-style
  blocks: BlockRule[]
  statements?: object # nested statements (ex: `@media` inside `@layer`)

ConditionalGroupRule: # @media, @supports, @container, @document (extends GroupRule)
  condition: string
  conditions: Rule[] # features: `(min-width: 400px)` -> Rule
  blocks: BlockRule[]

DescriptorsRule: # @font-face, @property, @page, @counter-style...
  rules: Rule[] # descriptors
  name?: string
  atrules?: { type: string, rules: Rule[] }[] # nested at-rules (ex: `@top-center` in `@page`)
  descriptor(name): value
```

##### Query Rule
```yml
QueryRule:
  rules: Rule[] # features: `(min-width: 400px)` -> Rule, `(hover)` and `(--narrow)` -> Rule with value `null`
  types: string[]
  only: boolean
  not: boolean
  deprecated?: true # type other than `all`, `print` or `screen` (ex: `speech`, `tv`)
```

#### Selector
Every selector has the same structure: a chain of compounds ([MDN: selector structure](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_selectors/Selector_structure)).
```yml
Selector:
  name: string
  type: 'SimpleSelector' | 'CompoundSelector' | 'ComplexSelector'
  compounds: Compound[] # the styled element is always the last one

Compound:
  combiner: null | 'DescendantSelector' | 'ChildSelector' | 'AdjacentSibling' | 'GeneralSibling' | 'ColumnCombiner'
  simpleSelectors: SimpleSelector[]
  pseudo?: Pseudo | Pseudo[]

SimpleSelector:
  name: string
  type: 'UniversalSelector' | 'HTMLSelector' | 'IDSelector' | 'ClassSelector' | 'AttrSelector' | 'PseudoSelector'
      | 'PseudoElementSelector' | 'NestingSelector' | 'PercentageSelector' | 'FromKeyframeSelector' | 'ToKeyframeSelector'
  inherited?: true # came from the parent block (css nesting)
```

```javascript
// 'nav > div.card:hover'
{
  name: "nav > div.card:hover",
  type: "ComplexSelector",
  compounds: [
    { combiner: null, simpleSelectors: [{ name: "nav", type: "HTMLSelector" }] },
    { combiner: "ChildSelector",
      simpleSelectors: [{ name: "div", type: "HTMLSelector" }, { name: ".card", type: "ClassSelector" }],
      pseudo: { name: ":hover", type: "PseudoClass" } }
  ]
}

for (const compound of selector.compounds)
  for (const simple of compound.simpleSelectors)
    console.log(compound.combiner, simple.name, simple.type)
```

##### Pseudo
```yml
Pseudo:
  name: string
  type: 'PseudoClass' | 'PseudoElement' | 'PseudoEvent'
  value?: string # has if pseudo contains parameters
```
_the type **PseudoEvent** is a custom support of CSSObject not has on CSS language_

#### References
Blocks, rules, statements, variables and comments have a `references` property, linking them.
It isn't enumerable (references are circular), so `JSON.stringify` works as before.
Use `new CSSObject({ references: false })` to skip them (faster on big files).

```yml
BlockRule.references:
  statement: MediaRule | KeyframeRule | null
  parent: BlockRule | null # css nesting
  children: BlockRule[] # css nesting
  comments: CommentBlock[]
  variables: VariableRule[] # variables used by the block rules
  groups: RepeatGroup[] # one for each selector, shared by the blocks with it
  repeated: BlockRule[] # other blocks with the same selector
  base: BlockRule[] # blocks of the selector without pseudo (`.btn:hover` -> `.btn`)
  pseudos: BlockRule[] # blocks of the same selector with pseudo (`.btn` -> `.btn:hover`, `.btn@click`)

RepeatGroup: # one instance for each selector (no copy of the lists in each block)
  selector: string
  blocks: BlockRule[] # blocks with the selector
  pseudos: BlockRule[] # blocks of the selector with pseudo

Rule.references:
  block: BlockRule | null
  statement: object | null
  comments: CommentBlock[]
  variables: VariableRule[] # closest declaration first

VariableRule.references:
  block: BlockRule
  rule: Rule
  statement: object | null
  usages: Rule[]

CommentBlock.references:
  block: BlockRule | null
  rule: Rule | null # trailing comment (same line) or the next rule
  statement: object | null

Statement.references: # MediaRule, KeyframeRule, FontfaceRule...
  blocks: BlockRule[]
  comments: CommentBlock[]

CustomMediaRule.references:
  usages: Rule[] # media query rules that use it (`@media (--narrow)`)

Rule.references: # rule of a media query (`(--narrow)`)
  customMedia: CustomMediaRule | null
```

```javascript
cssobj.static(":root { --main: red } .btn { color: var(--main) } .btn:hover { color: blue }", style => {
  const [ root, btn, hover ] = style.blocks
  btn.references.pseudos       // [ hover ]
  hover.references.base        // [ btn ]
  btn.references.variables     // [ VariableRule(--main) ]
})
```


## Be a Contributor

- This project was plan, writted and develop by [Kugi Haito](https://github.com/KugiHaito) 🍪
- Did you like my project? give _star_ or _fork_ to help, thanks 😁
- would you like to be a contributor? make me a _Pull Request_!
