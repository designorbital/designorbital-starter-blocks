/**
 * A searchable grid of the icons in WordPress's icon library.
 */

/**
 * WordPress dependencies
 */
import { Button, SearchControl, Spinner } from '@wordpress/components';
import { useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';

// "Móvil" is found by "movil".
const normalize = ( text ) =>
	text.normalize( 'NFD' ).replace( /[̀-ͯ]/g, '' ).toLowerCase().trim();

const matches = ( icon, search ) =>
	[ icon.name, icon.label, ...( icon.keywords ?? [] ) ].some( ( text ) =>
		normalize( text ).includes( search )
	);

/**
 * The drawing of one icon. WordPress cleans the SVG of every icon it registers.
 *
 * @param {Object} props
 * @param {Object} props.icon Icon from the library.
 */
export function IconImage( { icon } ) {
	return (
		<span
			aria-hidden="true"
			style={ { display: 'inline-flex' } }
			dangerouslySetInnerHTML={ { __html: icon.content } }
		/>
	);
}

/**
 * The picker.
 *
 * @param {Object}                 props
 * @param {Object[]|null}          props.icons    Icons, or null while they load.
 * @param {string|undefined}       props.value    Name of the chosen icon.
 * @param {(name: string) => void} props.onChange Called with the new icon's name.
 */
export default function IconPicker( { icons, value, onChange } ) {
	const [ search, setSearch ] = useState( '' );
	const term = normalize( search );
	const found = icons?.filter( ( icon ) => matches( icon, term ) );

	return (
		<div className="dosb-button-icon-picker">
			<SearchControl
				__nextHasNoMarginBottom
				label={ __( 'Search icons', 'designorbital-starter-blocks' ) }
				placeholder={ __(
					'Search icons',
					'designorbital-starter-blocks'
				) }
				value={ search }
				onChange={ setSearch }
			/>
			{ ! found && <Spinner /> }
			{ found?.length === 0 && (
				<p className="dosb-button-icon-picker__message" role="status">
					{ __( 'No icons found.', 'designorbital-starter-blocks' ) }
				</p>
			) }
			{ found?.length > 0 && (
				<div className="dosb-button-icon-picker__grid">
					{ found.map( ( icon ) => (
						<Button
							key={ icon.name }
							__next40pxDefaultSize
							label={ icon.label }
							showTooltip
							isPressed={ icon.name === value }
							onClick={ () => onChange( icon.name ) }
						>
							<IconImage icon={ icon } />
						</Button>
					) ) }
				</div>
			) }
		</div>
	);
}
