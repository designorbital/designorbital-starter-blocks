// Belong to the block's place on the page, not to its look.
const ALWAYS = [ 'align', 'anchor', 'lock', 'metadata' ];

const pick = ( source, keys ) =>
	Object.fromEntries(
		keys
			.filter( ( key ) => source?.[ key ] !== undefined )
			.map( ( key ) => [ key, source[ key ] ] )
	);

/**
 * Returns the attributes a block gets with another design: the design's look
 * and the user's own content.
 *
 * @param {Object}   options         Options.
 * @param {string[]} options.names   Every attribute the block has.
 * @param {Object}   options.current The block's attributes.
 * @param {Object}   options.design  The design's attributes, defaults filled in.
 * @param {Object}   options.keep    The user's content: `attributes`, `settings`, and
 *                                   `filled`, attributes kept only when not empty.
 * @return {Object} New attributes; undefined removes one.
 */
export function applyDesign( { names, current, design, keep } ) {
	const kept = [
		...ALWAYS,
		...keep.attributes,
		...( keep.filled ?? [] ).filter( ( name ) => current[ name ] ),
	];
	const next = {};

	names.forEach( ( name ) => {
		if ( ! kept.includes( name ) ) {
			next[ name ] = design[ name ];
		}
	} );

	// Outer spacing and the image shape stay too.
	const { margin } = current.style?.spacing ?? {};
	const { dimensions } = current.style ?? {};

	if ( margin || dimensions ) {
		next.style = {
			...design.style,
			...( dimensions && { dimensions } ),
			...( margin && {
				spacing: { ...design.style?.spacing, margin },
			} ),
		};
	}

	if ( keep.settings ) {
		const settings = { ...design.settings };

		keep.settings.forEach( ( key ) => delete settings[ key ] );
		next.settings = {
			...settings,
			...pick( current.settings, keep.settings ),
		};
	}

	return next;
}
