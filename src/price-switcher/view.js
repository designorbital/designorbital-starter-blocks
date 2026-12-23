/**
 * Price Switcher front end (Interactivity API). render.php prints the option
 * shown first, so the prices read correctly before this runs.
 *
 * Contexts: the switcher holds `selected`, `announcement` and `messages`; each
 * button adds its `index`, and each price its `prices`.
 */
import { getContext, store } from '@wordpress/interactivity';

store( 'designorbital-starter-blocks/price-switcher', {
	state: {
		get isPressed() {
			const { index, selected } = getContext();

			return index === selected;
		},
		get price() {
			const { prices, selected } = getContext();

			return prices[ selected ] || prices[ 0 ] || '';
		},
	},
	actions: {
		select() {
			const context = getContext();

			context.selected = context.index;
			context.announcement = context.messages[ context.index ] ?? '';
		},
	},
} );
