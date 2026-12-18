export const localExpected =  {
    cssText: '*{color:red}body{background-color:blue}',
    filename: null,
    comments: [],
    css: '*{color:red}body{background-color:blue}',
    statements: {
        charsets: [],
        imports: [],
        medias: [],
        keyframes: [],
        fontfaces: [],
        namespaces: [],
        layers: [],
        supports: [],
        containers: [],
        scopes: [],
        startingstyles: [],
        fontfeaturevalues: [],
        fontpalettevalues: [],
        counterstyles: [],
        pages: [],
        properties: [],
        positiontries: [],
        viewtransitions: [],
        colorprofiles: [],
        custommedias: [],
        functions: [],
        documents: [],
    },
    blocks: [
        {
            query: '*',
            selectors: [
                {
                    name: '*',
                    type: 'SimpleSelector',
                    compounds: [
                        {
                            combiner: null,
                            simpleSelectors: [{ name: '*', type: 'UniversalSelector' }],
                        },
                    ],
                },
            ],
            rules: [
                {
                    property: 'color',
                    isImportant: false,
                    value: 'red',
                    values: [{ type: 'keyword', value: 'red' }],
                },
            ],
        },
        {
            query: 'body',
            selectors: [
                {
                    name: 'body',
                    type: 'SimpleSelector',
                    compounds: [
                        {
                            combiner: null,
                            simpleSelectors: [{ name: 'body', type: 'HTMLSelector' }],
                        },
                    ],
                },
            ],
            rules: [
                {
                    property: 'background-color',
                    isImportant: false,
                    value: 'blue',
                    values: [{ type: 'keyword', value: 'blue' }],
                },
            ],
        },
    ],
    variables: [],
};

export const externalExpected =  {
    cssText: '*{color:red}body{background-color:blue}',
    filename: 'style.css',
    comments: [],
    css: '*{color:red}body{background-color:blue}',
    statements: {
        charsets: [],
        imports: [],
        medias: [],
        keyframes: [],
        fontfaces: [],
        namespaces: [],
        layers: [],
        supports: [],
        containers: [],
        scopes: [],
        startingstyles: [],
        fontfeaturevalues: [],
        fontpalettevalues: [],
        counterstyles: [],
        pages: [],
        properties: [],
        positiontries: [],
        viewtransitions: [],
        colorprofiles: [],
        custommedias: [],
        functions: [],
        documents: [],
    },
    blocks: [
        {
            query: '*',
            selectors: [
                {
                    name: '*',
                    type: 'SimpleSelector',
                    compounds: [
                        {
                            combiner: null,
                            simpleSelectors: [{ name: '*', type: 'UniversalSelector' }],
                        },
                    ],
                },
            ],
            rules: [
                {
                    property: 'color',
                    isImportant: false,
                    value: 'red',
                    values: [{ type: 'keyword', value: 'red' }],
                },
            ],
        },
        {
            query: 'body',
            selectors: [
                {
                    name: 'body',
                    type: 'SimpleSelector',
                    compounds: [
                        {
                            combiner: null,
                            simpleSelectors: [{ name: 'body', type: 'HTMLSelector' }],
                        },
                    ],
                },
            ],
            rules: [
                {
                    property: 'background-color',
                    isImportant: false,
                    value: 'blue',
                    values: [{ type: 'keyword', value: 'blue' }],
                },
            ],
        },
    ],
    variables: [],
};
