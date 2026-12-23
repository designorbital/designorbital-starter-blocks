/**
 * The slider settings: one slide at a time. Add-ons can add their own
 * fields, layouts and styles.
 *
 * Must match dosb_slider_fields() and dosb_slider_layout() in
 * includes/slider.php, which checks every saved value again.
 */

/**
 * Add-ons
 */
import * as addon from '@dosb/addons/slider/settings';

// Places on a slide where controls can sit, as the alignment matrix names them.
export const PLACEMENTS = [
	'top left',
	'top center',
	'top right',
	'center left',
	'center right',
	'bottom left',
	'bottom center',
	'bottom right',
];

// Settings that take one value. A choice lists its `values`; an optional
// size has a null default and is saved only when set.
const BASE_FIELDS = {
	effect: { default: 'slide', values: [ 'slide' ] },
	speed: { default: 500, min: 100, max: 5000 },
	end: { default: 'rewind', values: [ 'rewind', 'loop', 'stop' ] },
	touch: { default: true },
	autoHeight: { default: false },
	fillHeight: { default: false },
	autoplay: { default: false },
	delay: { default: 5000, min: 1000, max: 20000 },
	pauseOnHover: { default: true },
	pauseButton: { default: true },
	arrows: { default: true },
	arrowsPosition: {
		default: 'sides',
		values: [ 'sides', 'outside', 'bottom' ],
	},
	arrowsHover: { default: false },
	arrowsAlign: { default: 'center', values: [ 'center', 'top', 'bottom' ] },
	arrowsOffsetX: { default: null, min: 0, max: 200 },
	arrowsOffsetY: { default: null, min: 0, max: 200 },
	arrowIcon: { default: 'chevron', values: [ 'chevron' ] },
	arrowSize: { default: 44, min: 24, max: 96 },
	showPagination: { default: true },
	pagination: { default: 'dots', values: [ 'dots', 'none' ] },
	paginationPosition: { default: 'below', values: [ 'below', 'overlay' ] },
	paginationPlacement: { default: 'bottom center', values: PLACEMENTS },
	paginationAlign: {
		default: 'center',
		values: [ 'center', 'start', 'end' ],
	},
	paginationOffsetX: { default: null, min: 0, max: 200 },
	paginationOffsetY: { default: null, min: 0, max: 200 },
	dotStyle: { default: 'pill', values: [ 'pill', 'dots' ] },
	dotSize: { default: null, min: 6, max: 16 },
	dotGap: { default: null, min: 0, max: 40 },
	paginationDirection: {
		default: 'horizontal',
		values: [ 'horizontal', 'vertical' ],
	},
	arrowColor: { default: '' },
	arrowBackground: { default: '' },
	paginationColor: { default: '' },
	paginationInactiveColor: { default: '' },
};

export const FIELDS = addon.extendFields?.( BASE_FIELDS ) ?? BASE_FIELDS;

// One spacing became a side (X) and a top/bottom (Y) distance; an older saved
// spacing fills both. Must match dosb_slider_sanitize() in PHP.
const LEGACY = {
	arrowsOffsetX: 'arrowsSpacing',
	arrowsOffsetY: 'arrowsSpacing',
	paginationOffsetX: 'paginationSpacing',
	paginationOffsetY: 'paginationSpacing',
};

/**
 * Returns a setting's value, or its default when it is not saved or not a
 * value this plugin knows.
 *
 * @param {Object} settings Saved settings.
 * @param {string} key      Setting name.
 * @return {boolean|number|string|null|undefined} Value.
 */
export const getSetting = ( settings, key ) => {
	const field = FIELDS[ key ];
	const value = settings?.[ key ] ?? settings?.[ LEGACY[ key ] ];

	// The pagination switch. "None" was the older way to hide it. Mirrors
	// dosb_slider_sanitize() in PHP.
	const hidden =
		settings?.showPagination === false || settings?.pagination === 'none';

	if ( key === 'showPagination' ) {
		return ! hidden;
	}

	if ( key === 'pagination' && hidden ) {
		return 'none';
	}

	if ( ! field ) {
		return undefined;
	}

	if (
		value === undefined ||
		( field.values && ! field.values.includes( value ) )
	) {
		return field.default;
	}

	return value;
};

/**
 * Whether this plugin has a setting, or a value of a choice.
 *
 * @param {string} key     Setting name.
 * @param {string} [value] Value of a choice.
 * @return {boolean} True when available.
 */
export const isAvailable = ( key, value ) => {
	const field = FIELDS[ key ];

	if ( ! field ) {
		return false;
	}

	return (
		value === undefined || ! field.values || field.values.includes( value )
	);
};

/**
 * Returns the settings with one value changed. A default value is left out,
 * so only real choices are saved.
 *
 * @param {Object}                               settings Saved settings.
 * @param {string}                               key      Setting name.
 * @param {boolean|number|string|null|undefined} value    New value.
 * @return {Object} Updated settings.
 */
export const withSetting = ( settings, key, value ) => {
	const next = { ...settings };

	// Changing one distance moves an older saved spacing into both first.
	if ( LEGACY[ key ] && next[ LEGACY[ key ] ] !== undefined ) {
		const old = next[ LEGACY[ key ] ];

		Object.keys( LEGACY )
			.filter( ( name ) => LEGACY[ name ] === LEGACY[ key ] )
			.forEach( ( name ) => {
				next[ name ] = next[ name ] ?? old;
			} );
		delete next[ LEGACY[ key ] ];
	}

	if (
		value === undefined ||
		value === null ||
		value === FIELDS[ key ]?.default
	) {
		delete next[ key ];
	} else {
		next[ key ] = value;
	}

	return next;
};

/**
 * Returns where the arrows, pagination and pause button go. Mirrors
 * dosb_slider_layout() in PHP.
 *
 * Each part is a name (`prev`, `next`, `pagination`, `pause`) or a group with
 * `class` and `parts`. A row has `class` and `parts`.
 *
 * @param {Object} settings Saved settings.
 * @return {{stage: Array, above: ?Object, below: ?Object, classes: string[]}} Layout.
 */
export const getSliderLayout = ( settings ) => {
	const get = ( key ) => getSetting( settings, key );
	const arrows = get( 'arrows' );
	const pagination = get( 'pagination' ) !== 'none';
	const position = get( 'paginationPosition' );
	const bottom = arrows && get( 'arrowsPosition' ) === 'bottom';

	let layout = {
		stage: [],
		above: null,
		below: null,
		corners: [],
		classes: [
			`dosb-slider--arrows-${ get( 'arrowsPosition' ) }`,
			`dosb-slider--pagination-${ position }`,
		],
	};

	if ( arrows && ! bottom ) {
		layout.stage.push( 'prev', 'next' );

		if ( get( 'arrowsAlign' ) !== 'center' ) {
			layout.classes.push(
				`dosb-slider--arrows-align-${ get( 'arrowsAlign' ) }`
			);

			if ( get( 'arrowsPosition' ) === 'sides' ) {
				layout.corners.push(
					`${ get( 'arrowsAlign' ) } left`,
					`${ get( 'arrowsAlign' ) } right`
				);
			}
		}
	}

	if ( pagination && position === 'overlay' ) {
		layout.stage.push( 'pagination' );

		const [ vertical, horizontal ] = get( 'paginationPlacement' ).split(
			' '
		);

		if ( vertical !== 'bottom' ) {
			layout.classes.push( `dosb-slider--pagination-v-${ vertical }` );
		}

		if ( horizontal !== 'center' ) {
			layout.classes.push( `dosb-slider--pagination-h-${ horizontal }` );
		}

		if (
			get( 'pagination' ) === 'dots' &&
			get( 'paginationDirection' ) === 'vertical'
		) {
			layout.classes.push( 'dosb-slider--pagination-vertical' );
		}
	}

	if ( get( 'pagination' ) === 'dots' && get( 'dotStyle' ) !== 'pill' ) {
		layout.classes.push( `dosb-slider--dots-${ get( 'dotStyle' ) }` );
	}

	if ( pagination && get( 'paginationInactiveColor' ) ) {
		layout.classes.push( 'dosb-slider--pagination-inactive-color' );
	}

	const inRow = pagination && position === 'below';

	if ( bottom ) {
		layout.below = {
			class: inRow ? '' : 'dosb-slider__bar--arrows',
			parts: inRow
				? [ 'prev', 'pagination', 'next' ]
				: [ 'prev', 'next' ],
		};
	} else if ( inRow ) {
		layout.below = { class: '', parts: [ 'pagination' ] };
	}

	if ( inRow && get( 'paginationAlign' ) !== 'center' ) {
		layout.below.class = `${ layout.below.class } dosb-slider__bar--${ get(
			'paginationAlign'
		) }`.trim();
	}

	if ( get( 'autoplay' ) && get( 'pauseButton' ) ) {
		layout.stage.push( 'pause' );
	}

	if ( addon.extendLayout ) {
		layout = addon.extendLayout( layout, get );
	}

	// The pause button moves to a free corner.
	if ( layout.stage.includes( 'pause' ) ) {
		const taken = [ ...layout.corners ];

		if ( pagination && position === 'overlay' ) {
			taken.push( get( 'paginationPlacement' ) );
		}

		const corner =
			[ 'bottom right', 'bottom left', 'top right', 'top left' ].find(
				( free ) => ! taken.includes( free )
			) ?? 'bottom right';

		if ( corner !== 'bottom right' ) {
			layout.classes.push(
				`dosb-slider--pause-${ corner.replace( ' ', '-' ) }`
			);
		}
	}

	// Arrows on the slides can wait for the mouse (CSS keeps them on touch screens).
	if ( get( 'arrowsHover' ) && hasArrowsOnSlides( layout, settings ) ) {
		layout.classes.push( 'dosb-slider--arrows-hover' );
	}

	// The slider and its slides stretch to the height of the block around it.
	if ( get( 'fillHeight' ) ) {
		layout.classes.push( 'dosb-slider--fill' );
	}

	delete layout.corners;

	return layout;
};

/**
 * Whether the arrows sit over the slides: on the stage, and not beside it.
 * Mirrors dosb_slider_has_arrows_on_slides() in PHP.
 *
 * @param {Object} layout   Layout from getSliderLayout().
 * @param {Object} settings Saved settings.
 * @return {boolean} Whether they do.
 */
export const hasArrowsOnSlides = ( layout, settings ) =>
	!! getSetting( settings, 'arrows' ) &&
	getSetting( settings, 'arrowsPosition' ) !== 'outside' &&
	layout.stage.some(
		( part ) => part === 'prev' || !! part.parts?.includes( 'prev' )
	);

/**
 * Returns the inline style variables that lay the slides out and color the
 * controls. Mirrors dosb_slider_wrapper_attributes() in PHP.
 *
 * @param {Object} settings Saved settings.
 * @return {Object} Style.
 */
export const getSliderStyle = ( settings ) => {
	const style = {
		'--dosb-slider-arrow-size': `${ getSetting( settings, 'arrowSize' ) }px`,
		...addon.getLayoutStyle?.( settings ),
	};

	[
		[ 'arrowColor', 'arrow-color' ],
		[ 'arrowBackground', 'arrow-background' ],
		[ 'paginationColor', 'pagination-color' ],
		[ 'paginationInactiveColor', 'pagination-inactive-color' ],
	].forEach( ( [ key, name ] ) => {
		if ( settings?.[ key ] ) {
			style[ `--dosb-slider-${ name }` ] = settings[ key ];
		}
	} );

	// Optional sizes, such as the distances, become variables when set.
	Object.entries( FIELDS ).forEach( ( [ key, field ] ) => {
		const value = getSetting( settings, key );

		if ( field.default === null && typeof value === 'number' ) {
			const name = key.replace(
				/[A-Z]/g,
				( c ) => `-${ c.toLowerCase() }`
			);
			style[ `--dosb-slider-${ name }` ] = `${ value }px`;
		}
	} );

	return style;
};

/**
 * Returns the wrapper classes. Mirrors dosb_slider_wrapper_attributes() in PHP.
 *
 * @param {Object} settings Saved settings.
 * @return {string[]} Classes.
 */
export const getSliderClasses = ( settings ) => [
	'dosb-slider',
	...getSliderLayout( settings ).classes,
];
