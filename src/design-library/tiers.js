/**
 * WordPress dependencies
 */
import { __ } from '@wordpress/i18n';

const TIERS = {
	all: __( 'All', 'designorbital-starter-blocks' ),
	free: __( 'Free', 'designorbital-starter-blocks' ),
	pro: __( 'Pro', 'designorbital-starter-blocks' ),
};

/**
 * Returns the items of a tier.
 *
 * @param {Object[]} items Library items.
 * @param {string}   tier  `all`, `free` or `pro`.
 * @return {Object[]} Items.
 */
export const filterByTier = ( items, tier ) =>
	tier === 'all' ? items : items.filter( ( item ) => item.tier === tier );

/**
 * The All / Free / Pro filter, shown only when the library has items of more than one tier.
 *
 * @param {Object}              props
 * @param {Object[]}            props.items    Library items.
 * @param {string}              props.value    Selected tier.
 * @param {(v: string) => void} props.onChange Called with the new tier.
 */
export function TierFilter( { items, value, onChange } ) {
	if ( new Set( items.map( ( item ) => item.tier ) ).size < 2 ) {
		return null;
	}

	return (
		<div
			className="dosb-library__tiers"
			role="group"
			aria-label={ __(
				'Filter by plan',
				'designorbital-starter-blocks'
			) }
		>
			{ Object.entries( TIERS ).map( ( [ tier, label ] ) => (
				<button
					key={ tier }
					type="button"
					className="dosb-library__tab"
					aria-pressed={ value === tier }
					onClick={ () => onChange( tier ) }
				>
					{ label }
				</button>
			) ) }
		</div>
	);
}

/**
 * The plan badge on a card.
 *
 * @param {Object} props
 * @param {Object} props.item Library item.
 */
export function CardBadge( { item } ) {
	return item.tier === 'pro' ? (
		<span className="dosb-card__pro">{ TIERS.pro }</span>
	) : null;
}
