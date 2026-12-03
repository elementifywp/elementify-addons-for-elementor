/**
 * Webpack configuration.
 *
 * Follows the Elementify Framework layout: two configs extending
 * `@wordpress/scripts`, written to assets/build/{js,css} as [name] (no hashes).
 *
 * - `styles`  builds every top-level assets/src/css/*.{css,scss} file and each
 *             widget partial (css/widgets/_<name>.scss → css/widgets/<name>.css),
 *             each with its -rtl.css twin.
 * - `scripts` builds the JS entries below, one per widget script in
 *             js/widgets/; CSS is never bundled into JS.
 *
 * Files in assets/src/libraries are copied verbatim and never minified.
 */

/**
 * External dependencies
 */
const fs = require('fs');
const path = require('path');
const CssMinimizerPlugin = require('css-minimizer-webpack-plugin');
const RemoveEmptyScriptsPlugin = require('webpack-remove-empty-scripts');
const CopyPlugin = require('copy-webpack-plugin');

/**
 * WordPress dependencies
 */
const defaultConfig = require('@wordpress/scripts/config/webpack.config');

// Directory paths.
const SRC_DIR = path.resolve(__dirname, 'assets/src');
const BUILD_DIR = path.resolve(__dirname, 'assets/build');

// Third-party files shipped as-is.
const LIBRARY_EXCLUDE = /(^|[\\/])libraries[\\/]/;

/**
 * Images and fonts referenced from CSS/JS land in assets/build/{images,fonts}
 * with their original names, next to the copies made by CopyPlugin, so
 * existing URLs (e.g. the icon font) keep working. Paths are relative to each
 * config's output folder (assets/build/js or assets/build/css).
 */
const assetRules = [
	{
		test: /\.(png|jpe?g|gif|svg|ico|webp)$/i,
		type: 'asset/resource',
		generator: { filename: '../images/[name][ext]' },
	},
	{
		test: /\.(woff2?|eot|ttf|otf)$/i,
		type: 'asset/resource',
		generator: { filename: '../fonts/[name][ext]' },
	},
];

const isAssetRule = (rule) =>
	/png|jpe?g|gif|svg|woff|ttf|eot/.test(String(rule?.test || ''));

const isStyleRule = (rule) => /css/.test(String(rule?.test || ''));

/**
 * Plugins shared by both configs. A function, so each config gets its own
 * instances: plugins such as RemoveEmptyScriptsPlugin keep per-compiler state.
 *
 * @return {Array} Webpack plugins.
 */
const sharedPlugins = () => [
	// CleanWebpackPlugin would let each compile wipe the other config's
	// output; `npm run clean` empties assets/build instead.
	...defaultConfig.plugins.filter(
		(plugin) => plugin.constructor.name !== 'CleanWebpackPlugin'
	),
	new RemoveEmptyScriptsPlugin({
		stage: RemoveEmptyScriptsPlugin.STAGE_AFTER_PROCESS_PLUGINS,
	}),
	// Copy static assets.
	new CopyPlugin({
		patterns: ['images', 'libraries', 'fonts'].map((dir) => ({
			from: path.join(SRC_DIR, dir),
			to: path.join(BUILD_DIR, dir),
			noErrorOnMissing: true,
		})),
	}),
];

const sharedConfig = {
	...defaultConfig,
	module: {
		...defaultConfig.module,
		rules: [
			...defaultConfig.module.rules.filter((rule) => !isAssetRule(rule)),
			...assetRules,
		],
	},
	plugins: sharedPlugins(),
	optimization: {
		...defaultConfig.optimization,
		realContentHash: false,
		minimizer: defaultConfig.optimization.minimizer
			.map((plugin) => {
				// wp-scripts' TerserPlugin: leave library files untouched.
				if (plugin.options) {
					plugin.options.exclude = LIBRARY_EXCLUDE;
				}
				return plugin;
			})
			.concat([new CssMinimizerPlugin({ exclude: LIBRARY_EXCLUDE })]),
	},
	performance: {
		maxAssetSize: 512000,
		maxEntrypointSize: 512000,
	},
};

// Stylesheets: every top-level file in assets/src/css.
const styles = {
	...sharedConfig,
	output: {
		path: path.join(BUILD_DIR, 'css'),
		filename: '[name].js',
		chunkFilename: '[name].js',
	},
	entry: () => {
		const entries = {};
		const dir = path.join(SRC_DIR, 'css');

		if (fs.existsSync(dir)) {
			fs.readdirSync(dir).forEach((fileName) => {
				const fullPath = path.join(dir, fileName);
				if (
					!fs.lstatSync(fullPath).isDirectory() &&
					/\.(scss|css)$/.test(fileName)
				) {
					entries[fileName.replace(/\.[^/.]+$/, '')] = fullPath;
				}
			});
		}

		// One stylesheet per widget (css/widgets/<name>.css), so a page loads
		// only the styles of the widgets it uses.
		const widgetDir = path.join(dir, 'widgets');
		if (fs.existsSync(widgetDir)) {
			fs.readdirSync(widgetDir).forEach((fileName) => {
				const match = fileName.match(/^_(.+)\.scss$/);
				if (match) {
					entries[`widgets/${match[1]}`] = path.join(
						widgetDir,
						fileName
					);
				}
			});
		}

		return entries;
	},
	plugins: sharedPlugins().filter(
		(plugin) =>
			plugin.constructor.name !== 'DependencyExtractionWebpackPlugin'
	),
};

// Scripts.
const src = (...parts) => path.join(SRC_DIR, ...parts);

const scripts = {
	...sharedConfig,
	output: {
		path: path.join(BUILD_DIR, 'js'),
		filename: '[name].js',
		chunkFilename: '[name].js',
	},
	entry: {
		admin: src('js', 'admin.js'),
		editor: src('js', 'editor.js'),
		main: src('js', 'main.js'),
		// One script per widget (js/widgets/<name>.js).
		...Object.fromEntries(
			fs
				.readdirSync(src('js', 'widgets'))
				.filter((fileName) => /\.js$/.test(fileName))
				.map((fileName) => [
					`widgets/${fileName.replace(/\.js$/, '')}`,
					src('js', 'widgets', fileName),
				])
		),
	},
	module: {
		...sharedConfig.module,
		rules: sharedConfig.module.rules.filter((rule) => !isStyleRule(rule)),
	},
	plugins: sharedPlugins(),
	externals: {
		...defaultConfig.externals,
		jquery: 'jQuery',
	},
	resolve: {
		...sharedConfig.resolve,
		extensions: ['.tsx', '.ts', '.jsx', '.js'],
		alias: {
			...(sharedConfig.resolve?.alias || {}),
			'@': SRC_DIR,
		},
	},
};

module.exports = [scripts, styles];
