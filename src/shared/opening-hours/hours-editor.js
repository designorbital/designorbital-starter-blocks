/**
 * The hours form: one row per day with its time slots. Used in the block
 * sidebar and on Settings → Opening Hours.
 */

/**
 * WordPress dependencies
 */
import { Button, TextControl, ToggleControl } from '@wordpress/components';
import { __, sprintf } from '@wordpress/i18n';
import { closeSmall, plus } from '@wordpress/icons';

/**
 * Internal dependencies
 */
import { getWeek } from './days';
import './editor.scss';

const NEW_SLOT = { open: '09:00', close: '17:00' };

/**
 * Returns the slot to add after a day's last one: an hour later, for up to
 * four hours, so it never starts inside hours that are already there.
 *
 * @param {{open: string, close: string}} last Last time slot of the day.
 * @return {{open: string, close: string}} Time slot.
 */
function nextSlot( last ) {
	// Past midnight, or too late in the day: the user sets the times.
	if ( last.close <= last.open || last.close >= '22:00' ) {
		return { ...NEW_SLOT };
	}

	const [ hour, minute ] = last.close.split( ':' );
	const toTime = ( value ) =>
		`${ String( value ).padStart( 2, '0' ) }:${ minute }`;

	return {
		open: toTime( Number( hour ) + 1 ),
		close: toTime( Math.min( Number( hour ) + 5, 23 ) ),
	};
}

/**
 * Says how a slot that passes midnight is read.
 *
 * @param {{open: string, close: string}} slot Time slot.
 * @return {string} Hint, or an empty string.
 */
function slotHint( slot ) {
	if ( slot.open === '00:00' && slot.close === '00:00' ) {
		return __( 'Open 24 hours', 'designorbital-starter-blocks' );
	}

	return slot.close <= slot.open
		? __( 'Closes the next day', 'designorbital-starter-blocks' )
		: '';
}

/**
 * Hours form.
 *
 * @param {Object}                   props          Props.
 * @param {Object}                   props.hours    Hours by day key.
 * @param {?(hours: Object) => void} props.onChange Receives the new hours; null shows
 *                                                  the hours read-only.
 * @return {Element} Form.
 */
export default function HoursEditor( { hours, onChange } ) {
	const week = getWeek();
	const maxSlots = window.dosbHours?.maxSlots ?? 4;
	const slotsOf = ( day ) =>
		Array.isArray( hours?.[ day ] ) ? hours[ day ] : [];

	const setDay = ( day, slots ) => onChange( { ...hours, [ day ]: slots } );

	const setTime = ( day, index, field, value ) => {
		// A cleared field keeps its time: an empty time cannot be saved.
		if ( ! /^\d{2}:\d{2}$/.test( value ) ) {
			return;
		}
		setDay(
			day,
			slotsOf( day ).map( ( slot, i ) =>
				i === index ? { ...slot, [ field ]: value } : slot
			)
		);
	};

	const monday = slotsOf( 'mon' );
	const copyMonday = () =>
		onChange( {
			...hours,
			...Object.fromEntries(
				[ 'tue', 'wed', 'thu', 'fri' ].map( ( day ) => [
					day,
					monday.map( ( slot ) => ( { ...slot } ) ),
				] )
			),
		} );

	const timezone = window.dosbHours?.timezone;

	return (
		<div className="dosb-hours-editor">
			{ week.map( ( { key, name } ) => {
				const slots = slotsOf( key );
				const isOpen = slots.length > 0;

				return (
					<div className="dosb-hours-editor__day" key={ key }>
						{ onChange ? (
							<ToggleControl
								__nextHasNoMarginBottom
								label={ name }
								checked={ isOpen }
								help={
									isOpen
										? undefined
										: __(
												'Closed',
												'designorbital-starter-blocks'
											)
								}
								onChange={ ( open ) =>
									setDay( key, open ? [ NEW_SLOT ] : [] )
								}
							/>
						) : (
							<strong>{ name }</strong>
						) }

						{ ! onChange && ! isOpen && (
							<p className="dosb-hours-editor__read">
								{ __(
									'Closed',
									'designorbital-starter-blocks'
								) }
							</p>
						) }

						{ slots.map( ( slot, index ) =>
							onChange ? (
								<div
									className="dosb-hours-editor__slot"
									key={ index }
								>
									<TextControl
										__next40pxDefaultSize
										__nextHasNoMarginBottom
										type="time"
										label={ __(
											'Opens',
											'designorbital-starter-blocks'
										) }
										value={ slot.open }
										onChange={ ( value ) =>
											setTime( key, index, 'open', value )
										}
									/>
									<TextControl
										__next40pxDefaultSize
										__nextHasNoMarginBottom
										type="time"
										label={ __(
											'Closes',
											'designorbital-starter-blocks'
										) }
										value={ slot.close }
										onChange={ ( value ) =>
											setTime(
												key,
												index,
												'close',
												value
											)
										}
									/>
									<Button
										size="small"
										icon={ closeSmall }
										label={ sprintf(
											/* translators: %s: day name, such as Monday. */
											__(
												'Remove these hours from %s',
												'designorbital-starter-blocks'
											),
											name
										) }
										onClick={ () =>
											setDay(
												key,
												slots.filter(
													( _, i ) => i !== index
												)
											)
										}
									/>
									{ slotHint( slot ) && (
										<p className="dosb-hours-editor__hint">
											{ slotHint( slot ) }
										</p>
									) }
								</div>
							) : (
								<p
									className="dosb-hours-editor__read"
									key={ index }
								>
									{ `${ slot.open } – ${ slot.close }` }
								</p>
							)
						) }

						{ onChange && isOpen && slots.length < maxSlots && (
							<Button
								variant="link"
								icon={ plus }
								iconSize={ 18 }
								onClick={ () =>
									setDay( key, [
										...slots,
										nextSlot( slots[ slots.length - 1 ] ),
									] )
								}
							>
								{ __(
									'Add more hours',
									'designorbital-starter-blocks'
								) }
							</Button>
						) }
					</div>
				);
			} ) }

			{ onChange && monday.length > 0 && (
				<Button variant="secondary" onClick={ copyMonday }>
					{ __(
						'Copy Monday to Tuesday–Friday',
						'designorbital-starter-blocks'
					) }
				</Button>
			) }

			<p className="dosb-hours-editor__note">
				{ timezone
					? sprintf(
							/* translators: %s: time zone, such as Europe/London. */
							__(
								'Times are in the site’s time zone: %s.',
								'designorbital-starter-blocks'
							),
							timezone
						)
					: __(
							'Times are in the site’s time zone.',
							'designorbital-starter-blocks'
						) }{ ' ' }
				{ onChange && window.dosbHours?.settings && (
					<a href={ window.dosbHours.settings }>
						{ __(
							'Change it in Settings → General.',
							'designorbital-starter-blocks'
						) }
					</a>
				) }
				{ ! onChange &&
					__(
						'Only administrators can change the opening hours.',
						'designorbital-starter-blocks'
					) }
			</p>
		</div>
	);
}
