/**
 * WordPress dependencies
 */
import { useBlockProps } from '@wordpress/block-editor';

/**
 * Internal dependencies
 */
import { getWeek } from '../shared/opening-hours/days';

/**
 * Editor view: the day's name, from the Hours Days block around it.
 *
 * @param {Object} props         Props.
 * @param {Object} props.context Block context.
 * @return {Element} Block in the editor.
 */
export default function Edit( { context } ) {
	const days = context[ 'dosb/days' ] ?? [ 'mon' ];
	const field = context[ 'dosb/dayFormat' ] === 'short' ? 'short' : 'name';
	const names = Object.fromEntries(
		getWeek().map( ( day ) => [ day.key, day[ field ] ] )
	);
	const text =
		days.length > 1
			? `${ names[ days[ 0 ] ] } – ${ names[ days[ days.length - 1 ] ] }`
			: names[ days[ 0 ] ];

	return (
		<>
			<div { ...useBlockProps() }>{ text }</div>
		</>
	);
}
