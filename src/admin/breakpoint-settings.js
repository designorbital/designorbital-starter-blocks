/**
 * WordPress dependencies
 */
import { useState } from '@wordpress/element';
import { Button, Notice, TextControl } from '@wordpress/components';
import apiFetch from '@wordpress/api-fetch';
import { __, sprintf } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import { sectionId } from './filter-bar';

const MIN_WIDTH = 320;
const MAX_WIDTH = 2560;

const FIELDS = [
	{ name: 'small', label: __( 'Small', 'designorbital-starter-blocks' ) },
	{ name: 'medium', label: __( 'Medium', 'designorbital-starter-blocks' ) },
	{ name: 'large', label: __( 'Large', 'designorbital-starter-blocks' ) },
	{ name: 'xlarge', label: __( 'XLarge', 'designorbital-starter-blocks' ) },
	{ name: 'wide', label: __( 'Wide', 'designorbital-starter-blocks' ) },
	{ name: 'huge', label: __( 'Huge', 'designorbital-starter-blocks' ) },
];

const isValid = ( widths ) =>
	FIELDS.every( ( { name }, index ) => {
		const width = widths[ name ];
		const previous = index ? widths[ FIELDS[ index - 1 ].name ] : 0;

		return (
			Number.isInteger( width ) &&
			width >= MIN_WIDTH &&
			width <= MAX_WIDTH &&
			width > previous
		);
	} );

export const BREAKPOINTS_TITLE = __(
	'Breakpoints',
	'designorbital-starter-blocks'
);

const BREAKPOINTS_HELP = __(
	'Widths in pixels for the block options that use breakpoints. Changes apply only to blocks where such an option is switched on; WordPress keeps its own widths for everything else.',
	'designorbital-starter-blocks'
);

export const BREAKPOINTS_SEARCH_TEXT = [
	BREAKPOINTS_TITLE,
	BREAKPOINTS_HELP,
	...FIELDS.map( ( { label } ) => label ),
].join( ' ' );

export default function BreakpointSettings( {
	settings,
	setSettings,
	isHidden,
} ) {
	const [ values, setValues ] = useState( settings.breakpoints );
	const [ isSaving, setIsSaving ] = useState( false );
	const [ saved, setSaved ] = useState( false );
	const [ error, setError ] = useState( null );

	const save = async () => {
		const breakpoints = Object.fromEntries(
			FIELDS.map( ( { name } ) => [ name, Number( values[ name ] ) ] )
		);

		setSaved( false );

		if ( ! isValid( breakpoints ) ) {
			setError(
				sprintf(
					/* translators: 1: smallest width, 2: largest width, in pixels. */
					__(
						'Enter whole numbers from %1$d to %2$d, each larger than the one before it.',
						'designorbital-starter-blocks'
					),
					MIN_WIDTH,
					MAX_WIDTH
				)
			);
			return;
		}

		setError( null );
		setIsSaving( true );

		try {
			await apiFetch( {
				path: '/designorbital-starter-blocks/v1/settings/breakpoints',
				method: 'POST',
				data: { breakpoints },
			} );
			setSettings( ( prev ) => ( { ...prev, breakpoints } ) );
			setSaved( true );
		} catch ( requestError ) {
			setError(
				requestError?.message ||
					__(
						'The change could not be saved.',
						'designorbital-starter-blocks'
					)
			);
		}

		setIsSaving( false );
	};

	return (
		<section
			id={ sectionId( BREAKPOINTS_TITLE ) }
			className="dosb-settings"
			hidden={ isHidden }
		>
			<h2>{ BREAKPOINTS_TITLE }</h2>

			<div className="dosb-setting dosb-setting--stacked">
				<p>{ BREAKPOINTS_HELP }</p>

				{ error && (
					<Notice status="error" onRemove={ () => setError( null ) }>
						{ error }
					</Notice>
				) }

				<div className="dosb-breakpoints">
					{ FIELDS.map( ( { name, label } ) => (
						<TextControl
							key={ name }
							__next40pxDefaultSize
							__nextHasNoMarginBottom
							type="number"
							min={ MIN_WIDTH }
							max={ MAX_WIDTH }
							label={ label }
							value={ values[ name ] }
							onChange={ ( value ) => {
								setSaved( false );
								setValues( ( prev ) => ( {
									...prev,
									[ name ]: value,
								} ) );
							} }
						/>
					) ) }
				</div>

				<div className="dosb-setting__action">
					<Button
						variant="primary"
						isBusy={ isSaving }
						disabled={ isSaving }
						accessibleWhenDisabled
						onClick={ save }
					>
						{ __( 'Save widths', 'designorbital-starter-blocks' ) }
					</Button>
					<Button
						variant="tertiary"
						onClick={ () => {
							setSaved( false );
							setError( null );
							setValues( window.dosbAdmin.breakpointDefaults );
						} }
					>
						{ __(
							'Reset to defaults',
							'designorbital-starter-blocks'
						) }
					</Button>
					<span role="status" className="dosb-setting__status">
						{ saved &&
							__( 'Saved', 'designorbital-starter-blocks' ) }
					</span>
				</div>
			</div>
		</section>
	);
}
