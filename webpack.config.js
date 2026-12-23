/**
 * Webpack config: extends `@wordpress/scripts` with the admin page and the
 * core block extensions, which have no block.json of their own.
 *
 * Blocks can be extended by add-on modules imported as `@dosb/addons/…`. This
 * plugin has none, so every such import resolves to an empty module.
 */
const path = require( 'path' );
// eslint-disable-next-line import/no-extraneous-dependencies -- provided by @wordpress/scripts.
const webpack = require( 'webpack' );
const defaultConfig = require( '@wordpress/scripts/config/webpack.config' );

const TEXT_DOMAIN = 'designorbital-starter-blocks';

const EXTENSIONS = [
	'nav-breakpoint',
	'nav-style',
	'aspect-ratio',
	'responsive-order',
	'responsive-columns',
	'z-index',
	'reading-time-text',
	'todays-date',
	'fill-height',
	'button-icon',
	'entrance-animation',
	'loop-animation',
	'image-mask',
	'image-scroll',
	'image-badge',
];

/**
 * Add the plugin's entries and settings to one `@wordpress/scripts` config.
 *
 * @param {Object} config Webpack config.
 * @return {Object} Updated config.
 */
const extendConfig = ( config ) => {
	const addonPlugin = new webpack.NormalModuleReplacementPlugin(
		/^@dosb\/addons\//,
		path.resolve( __dirname, 'src/shared/no-addon.js' )
	);
	// Missing add-on exports are expected: each one is checked before use.
	const ignoreWarnings = [
		...( config.ignoreWarnings ?? [] ),
		{
			message:
				/\(imported as 'addon'\) was not found in '@dosb\/addons\//,
		},
	];

	// The script module build: the blocks' viewScriptModule files, plus the
	// front end of Entrance Animation.
	if ( config.output?.module ) {
		const moduleEntry = config.entry;

		return {
			...config,
			entry: async () => ( {
				...( typeof moduleEntry === 'function'
					? await moduleEntry()
					: moduleEntry ),
				'extensions/entrance-animation/view': path.resolve(
					__dirname,
					'src/extensions/entrance-animation/view.js'
				),
			} ),
			ignoreWarnings,
			plugins: [ ...config.plugins, addonPlugin ],
		};
	}

	const defaultEntry = config.entry;

	// The admin menu icon needs a file name PHP can rely on.
	config.plugins
		.find( ( plugin ) => plugin.constructor.name === 'CopyPlugin' )
		?.patterns.push(
			{
				from: 'design-library/logo.webp',
				to: 'images/logo.webp',
				context: 'src',
			},
			// Sample pictures of the Image Comparison designs.
			{
				from: 'image-comparison/images/*.webp',
				to: 'images/[name][ext]',
				context: 'src',
			}
		);

	return {
		...config,
		entry: async () => ( {
			...( typeof defaultEntry === 'function'
				? await defaultEntry()
				: defaultEntry ),
			'admin/index': path.resolve( __dirname, 'src/admin/index.js' ),
			// Category logo and "Need Help?" panel of the plugin's own blocks.
			'editor/index': path.resolve( __dirname, 'src/editor/index.js' ),
			...Object.fromEntries(
				EXTENSIONS.map( ( slug ) => [
					`extensions/${ slug }/index`,
					path.resolve(
						__dirname,
						`src/extensions/${ slug }/index.js`
					),
				] )
			),
			// Settings → Opening Hours.
			'opening-hours-settings/index': path.resolve(
				__dirname,
				'src/opening-hours-settings/index.js'
			),
			// Front end of the Slider block.
			'slider-frontend/index': path.resolve(
				__dirname,
				'src/shared/slider/frontend.js'
			),
		} ),
		output: {
			...config.output,
			uniqueName: TEXT_DOMAIN,
		},
		ignoreWarnings,
		plugins: [ ...config.plugins, addonPlugin ],
	};
};

module.exports = Array.isArray( defaultConfig )
	? defaultConfig.map( extendConfig )
	: extendConfig( defaultConfig );
