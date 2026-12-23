/**
 * Changing the design of a Price Switcher without losing the user's options
 * and prices.
 */

/**
 * WordPress dependencies
 */
import { cloneBlock } from '@wordpress/blocks';

/**
 * Internal dependencies
 */
import { SWITCHER } from '../shared/price-switcher/selected';

const PRICE = 'designorbital-starter-blocks/switch-price';

/**
 * Returns the prices of a Price Switcher, in the order they stand in.
 *
 * @param {Object[]} blocks Inner blocks.
 * @return {Object[]} Attributes of every Switch Price.
 */
export function getPrices( blocks ) {
	return blocks.flatMap( ( block ) => {
		if ( block.name === PRICE ) {
			const { prices, prefix, suffix } = block.attributes;

			return [
				{
					prices: [ ...( prices ?? [] ) ],
					prefix: prefix ?? '',
					suffix: suffix ?? '',
				},
			];
		}

		// A Price Switcher inside this one has prices of its own.
		return block.name === SWITCHER ? [] : getPrices( block.innerBlocks );
	} );
}

const getContent = ( { attributes, innerBlocks } ) =>
	JSON.stringify( [
		( attributes.options ?? [] ).map( ( { label, note } ) => [
			label ?? '',
			note ?? '',
		] ),
		getPrices( innerBlocks ),
	] );

/**
 * Whether a Price Switcher still has the sample options and prices it came
 * with, so there is nothing of the user's to keep.
 *
 * @param {Object}   block   Price Switcher.
 * @param {Object[]} samples Price Switchers as they come: designs and layouts.
 * @return {boolean} Whether nothing was changed.
 */
export function isUntouched( block, samples ) {
	const content = getContent( block );

	return samples.some( ( sample ) => getContent( sample ) === content );
}

/**
 * Puts the options and prices of one Price Switcher into another design.
 *
 * Prices go into the design's places in order. A place that is left over keeps
 * its sample price, for as many options as there are.
 *
 * @param {Object} from   The user's Price Switcher.
 * @param {Object} design The new design.
 * @return {Object} The design with the user's content.
 */
export function keepContent( from, design ) {
	const { options, selected, label, anchor } = from.attributes;
	const prices = getPrices( from.innerBlocks );

	const fill = ( block ) => {
		if ( block.name === PRICE ) {
			const own = prices.shift();

			return cloneBlock(
				block,
				own ?? {
					prices: options.map(
						( option, index ) =>
							block.attributes.prices[ index ] ?? ''
					),
				}
			);
		}

		return block.name === SWITCHER
			? cloneBlock( block )
			: cloneBlock( block, {}, block.innerBlocks.map( fill ) );
	};

	return cloneBlock(
		design,
		{ options, selected, label, anchor },
		design.innerBlocks.map( fill )
	);
}
