const path = require('path')
const TerserPlugin = require('terser-webpack-plugin')
const { BannerPlugin } = require('webpack')

module.exports = {
    entry: './CSSObject/CSSObject.js',

    optimization: {
        minimize: true,
        minimizer: [
            new TerserPlugin({
                terserOptions: {
                    keep_classnames: true,
                    keep_fnames: true
                }
            })
        ]
    },

    module: {
        rules: [{ 
            test: /\.js$/,
            exclude: /node_modules/,
            loader: "babel-loader",
            options: {
              presets: [
                '@babel/preset-env', {
                    plugins: ['@babel/plugin-transform-runtime'],
                },
              ],
            },
        }]
    },

    output: {
        path: path.resolve('./'),
        filename: 'cssobject.js',
        // global `CSSObject` is the class (not the module object)
        library: { name: 'CSSObject', type: 'var', export: 'default' },
    },

    plugins: [
        // global alias `CSSObj` (instance of CSSObject), see README
        new BannerPlugin({ banner: 'var CSSObj = new CSSObject();', raw: true, footer: true }),
    ],
}
