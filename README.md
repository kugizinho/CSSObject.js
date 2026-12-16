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
_the external method use a callback in promise, so it has a short call delay..._

You can use the method `.options()`, to filter external stylesheets
```javascript
cssobj.options({
  load_min: false, // '.min.css' (default is `true`)
  ignore_files: [], // ignored if `only_files` not empty
  only_files: []
}).external(style => {
  console.log(style)
})
```
the `options` object can also be passed in **CSSObject** constructor, and haven't effect for local stylesheets

<!-- code supports -->
### Supports
See on table, what statments and others things this parser supports:

#### CSS At-Rules
All at-rules of [MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules) are described in `ICSSStatments` (key, delimiter, type, descriptors and nested at-rules). Each at-rule has a rule class that extends the base class of its type (`rules/groups`):

| Statment            | Example                                                 | Type              | Supports |
|---------------------|---------------------------------------------------------|-------------------|----------|
| Charset             | `@charset <type>;`                                      | Statment          |    ✅   |
| Import              | `@import <URL> <where?>;`                               | Statment          |    ✅   |
| Namespace           | `@namespace <prefix?> <URL>;`                           | Statment          |    ✅   |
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
| Custom Media        | `@custom-media <name> <query>;`                         | Statment          |    ✅   |
| Function            | `@function <name>(<params>) { <declarations> }`         | Descriptors       |    ✅   |
| Document            | `@document <url> { <blocks> }` _(deprecated)_           | Conditional group |    ✅   |

At-rules with vendor prefix (`@-webkit-keyframes`, `@-moz-document`...) are read as the at-rule, with a `vendor` field (ex: `vendor: "-webkit-"`).

see about this statments and others [at-rules here](https://developer.mozilla.org/en-US/docs/Web/CSS/At-rule)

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
    ICSSStatments.js
    IMedia.js
    ISelector.js
    IPseudo.js
    IUnit.js
  parser: # files responsible for data processing
    BlocksParser.js
    CommentBlock.js
    ParserBlock.js
    StatmentsParser.js
    Stylesheet.js
  queries: # classes thats work of queries part
    Selector.js
    Pseudo.js
  rules: # classes thats work of rules statments
    groups: # base classes by statment type
      StatmentRule.js # `@name ...;`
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
    QuerieRule.js
    Rule.js
    ScopeRule.js
    StartingStyleRule.js
    SupportsRule.js
    VariableRule.js
    ViewTransitionRule.js
  CSSObject.js
  CSSParser.js
example.css # example css code
index.html
main.js # usage of `CSSObject.js`
```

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
  - [QuerieRule](#querie-rule)
- [Selector](#selector)
    - [Pseudo](#pseudo)
- [References](#references)


#### CSSObject
```yml
CSSObject:
  options(options: object)
  static(text: string, callback: function)
  local(callback: function, all: boolean?)
  external(callback: function) # callback in promise

```
callbacks functions return [**Stylesheet**](#stylesheet) object

#### Stylesheet
```yml
Stylesheet:
  cssText: string # contains break-lines and spaces
  css: string # clean string (without break-lines and spaces)
  comments: CommentBlock[]
  blocks: BlockRule[]
  variables: VariableRule[]
  filename: string | null
  statments: { # one list for each at-rule (`LIST` in ICSSStatments)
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
  statments?: object # at-rules inside the block (ex: `@media`), resolved with the parent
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
  value: string | string[] | FunctionRule
  values: object[] | object[][] # ex.: "10px" => [{value: 10, unit: "PIXELS"}]
                                # comma list: "0 1px, 2px" => [[{...}, {...}], [{...}]]
  prop: string # alias to `property`
  isImportant: boolean
```

##### Variable Rule
```yml
VariableRule:
  name: string
  value: string | string[] | FunctionRule
  scope: string
  statment: string
```

##### Function Rule
```yml
FunctionRule:
  name: string
  value: string | string[] # may contains FunctionRule object
```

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
  name: string # `font-family` value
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
  queries: QuerieRule[]
  blocks: BlockRule[]
```

##### Group Rules (base classes)
```yml
StatmentRule: # @namespace, @custom-media, @charset, @import
  prelude: string # (or the fields of the statment)

GroupRule: # @layer, @scope, @starting-style
  blocks: BlockRule[]
  statments?: object # nested statments (ex: `@media` inside `@layer`)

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

##### Querie Rule
```yml
QuerieRule:
  rules: Rule[]
  types: string[]
  only: boolean
  not: boolean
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
Blocks, rules, statments, variables and comments have a `references` property, linking them.
It isn't enumerable (references are circular), so `JSON.stringify` works as before.

```yml
BlockRule.references:
  statment: MediaRule | KeyframeRule | null
  parent: BlockRule | null # css nesting
  children: BlockRule[] # css nesting
  comments: CommentBlock[]
  variables: VariableRule[] # variables used by the block rules
  repeated: BlockRule[] # other blocks with the same selector
  base: BlockRule[] # blocks of the selector without pseudo (`.btn:hover` -> `.btn`)
  pseudos: BlockRule[] # blocks of the same selector with pseudo (`.btn` -> `.btn:hover`, `.btn@click`)

Rule.references:
  block: BlockRule | null
  statment: object | null
  comments: CommentBlock[]
  variables: VariableRule[] # closest declaration first

VariableRule.references:
  block: BlockRule
  rule: Rule
  statment: object | null
  usages: Rule[]

CommentBlock.references:
  block: BlockRule | null
  rule: Rule | null # trailing comment (same line) or the next rule
  statment: object | null

Statment.references: # MediaRule, KeyframeRule, FontfaceRule...
  blocks: BlockRule[]
  comments: CommentBlock[]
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
