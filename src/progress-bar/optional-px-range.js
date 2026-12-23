/**
 * WordPress Dependencies
 */
import { RangeControl } from '@wordpress/components';

/**
 * Optional pixel slider backed by a string attribute, where an empty
 * string means "use the stylesheet default".
 * @param {Object}                  props
 * @param {string}                  props.label    Control label.
 * @param {string}                  props.help     Help text.
 * @param {string}                  props.value    Stored attribute value ('' when unset).
 * @param {(value: string) => void} props.onChange Receives the new string value.
 * @param {number}                  props.min      Minimum value.
 * @param {number}                  props.max      Maximum value.
 * @param {number}                  props.step     Step size.
 * @return {Element} Range control.
 */
const OptionalPxRange = ( {
	label,
	help,
	value,
	onChange,
	min = 0,
	max = 100,
	step = 1,
} ) => (
	<RangeControl
		label={ label }
		help={ help }
		value={ value === '' ? undefined : Number( value ) }
		onChange={ ( newValue ) =>
			onChange( newValue === undefined ? '' : String( newValue ) )
		}
		min={ min }
		max={ max }
		step={ step }
		allowReset={ true }
		__next40pxDefaultSize={ true }
		__nextHasNoMarginBottom={ true }
	/>
);

export default OptionalPxRange;
