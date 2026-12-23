/**
 * WordPress dependencies
 */
// Core's own segmented control, used across the block sidebar since WP 6.0.
// It has no stable name yet; WordPress keeps experimental exports working.
/* eslint-disable @wordpress/no-unsafe-wp-apis */
import {
	__experimentalToggleGroupControl as ToggleGroupControl,
	__experimentalToggleGroupControlOption as ToggleGroupControlOption,
} from '@wordpress/components';
/* eslint-enable @wordpress/no-unsafe-wp-apis */
import { __ } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import { SCREEN_SIZES } from './screen-sizes';
import './screen-size-picker.scss';

/**
 * The XS · SM · MD · LG · XL · 2XL · 3XL switcher shared by the responsive
 * extensions. A dot marks the sizes that hold a value.
 *
 * @param {Object}                 props
 * @param {string}                 props.value    Selected size.
 * @param {(size: string) => void} props.onChange Called with the new size.
 * @param {string[]}               props.filled   Sizes that hold a value.
 */
export default function ScreenSizePicker( { value, onChange, filled } ) {
	const selected = SCREEN_SIZES.find( ( size ) => size.value === value );

	return (
		<ToggleGroupControl
			__next40pxDefaultSize
			__nextHasNoMarginBottom
			className="dosb-screen-size-picker"
			label={ __( 'Screen size', 'designorbital-starter-blocks' ) }
			help={ selected?.description }
			value={ value }
			onChange={ onChange }
			isBlock
		>
			{ SCREEN_SIZES.map( ( size ) => (
				<ToggleGroupControlOption
					key={ size.value }
					value={ size.value }
					label={ size.short }
					aria-label={ size.label }
					showTooltip
					className={
						filled.includes( size.value )
							? 'dosb-screen-size-picker__option has-value'
							: 'dosb-screen-size-picker__option'
					}
				/>
			) ) }
		</ToggleGroupControl>
	);
}
