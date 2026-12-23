/**
 * Navigation Style: a polished full-menu dropdown and default overlay.
 * The classes on the front end are added in includes/extensions/nav-style.php.
 */

/**
 * WordPress dependencies
 */
import { InspectorControls } from '@wordpress/block-editor';
import { PanelBody, SelectControl, ToggleControl } from '@wordpress/components';
import { createHigherOrderComponent } from '@wordpress/compose';
import { store as coreStore } from '@wordpress/core-data';
import { useSelect } from '@wordpress/data';
import { addFilter } from '@wordpress/hooks';
import { __ } from '@wordpress/i18n';
import clsx from 'clsx';

/**
 * Internal dependencies
 */
import ClearAttributes from '../shared/clear-attributes';
import './editor.scss';
import './style.scss';

const BLOCK = 'core/navigation';
const DEFAULT_STYLE = 'light';

const STYLES = [
	{ value: 'light', label: __( 'Light', 'designorbital-starter-blocks' ) },
	{
		value: 'light-bordered',
		label: __( 'Light Bordered', 'designorbital-starter-blocks' ),
	},
	{ value: 'dark', label: __( 'Dark', 'designorbital-starter-blocks' ) },
	{
		value: 'dark-bordered',
		label: __( 'Dark Bordered', 'designorbital-starter-blocks' ),
	},
];

// "Always" never shows the full menu, so it has no dropdowns.
const dropdownApplies = ( attributes ) => attributes.overlayMenu !== 'always';

// "Off" has no overlay, and a custom overlay is designed in the editor.
const overlayApplies = ( attributes ) =>
	attributes.overlayMenu !== 'never' && ! attributes.overlay;

// Whether the editor shows a Navigation Overlay template part. This is the check
// core's Navigation block uses; the store is missing outside post and site editors.
const useIsInOverlay = () =>
	useSelect( ( select ) => {
		const editor = select( 'core/editor' );
		const postId = editor?.getCurrentPostId?.();

		if ( ! postId || editor.getCurrentPostType() !== 'wp_template_part' ) {
			return false;
		}

		return (
			select( coreStore ).getEditedEntityRecord(
				'postType',
				'wp_template_part',
				postId
			)?.area === 'navigation-overlay'
		);
	}, [] );

addFilter(
	'blocks.registerBlockType',
	'designorbital-starter-blocks/nav-style/attributes',
	( settings, name ) =>
		name === BLOCK
			? {
					...settings,
					attributes: {
						...settings.attributes,
						dosbDropdownStyle: { type: 'string', default: '' },
						dosbOverlayStyle: { type: 'string', default: '' },
					},
				}
			: settings
);

function StyleOption( { label, styleLabel, styleHelp, value, onChange } ) {
	return (
		<>
			<ToggleControl
				__nextHasNoMarginBottom
				label={ label }
				help={
					value
						? undefined
						: __(
								'Off: the block follows WordPress.',
								'designorbital-starter-blocks'
							)
				}
				checked={ !! value }
				onChange={ ( isOn ) => onChange( isOn ? DEFAULT_STYLE : '' ) }
			/>
			{ !! value && (
				<SelectControl
					__next40pxDefaultSize
					__nextHasNoMarginBottom
					label={ styleLabel }
					help={ styleHelp }
					value={ value }
					options={ STYLES }
					onChange={ onChange }
				/>
			) }
		</>
	);
}

function NavigationEdit( { BlockEdit, ...props } ) {
	const { attributes, setAttributes } = props;
	const isInOverlay = useIsInOverlay();
	const hasDropdown = dropdownApplies( attributes );
	const hasOverlay = overlayApplies( attributes );

	const stale = [
		! hasDropdown && attributes.dosbDropdownStyle && 'dosbDropdownStyle',
		! hasOverlay && attributes.dosbOverlayStyle && 'dosbOverlayStyle',
	].filter( Boolean );

	return (
		<>
			<BlockEdit { ...props } />
			{ stale.length > 0 && (
				<ClearAttributes
					names={ stale }
					setAttributes={ setAttributes }
				/>
			) }
			{ ( hasDropdown || hasOverlay ) && (
				<InspectorControls>
					<PanelBody
						title={ __(
							'Menu Style (DesignOrbital)',
							'designorbital-starter-blocks'
						) }
						initialOpen={ false }
					>
						<div className="dosb-nav-style-controls">
							{ hasDropdown && (
								<StyleOption
									label={
										isInOverlay
											? __(
													'Polished sub-menus',
													'designorbital-starter-blocks'
												)
											: __(
													'Polished dropdown',
													'designorbital-starter-blocks'
												)
									}
									styleLabel={
										isInOverlay
											? __(
													'Sub-menu style',
													'designorbital-starter-blocks'
												)
											: __(
													'Dropdown style',
													'designorbital-starter-blocks'
												)
									}
									styleHelp={
										isInOverlay &&
										attributes.submenuVisibility ===
											'always'
											? __(
													'Sub-menus that are always open have no box, so light and dark look the same.',
													'designorbital-starter-blocks'
												)
											: undefined
									}
									value={ attributes.dosbDropdownStyle }
									onChange={ ( value ) =>
										setAttributes( {
											dosbDropdownStyle: value,
										} )
									}
								/>
							) }
							{ hasOverlay && (
								<StyleOption
									label={ __(
										'Polished overlay',
										'designorbital-starter-blocks'
									) }
									styleLabel={ __(
										'Overlay style',
										'designorbital-starter-blocks'
									) }
									value={ attributes.dosbOverlayStyle }
									onChange={ ( value ) =>
										setAttributes( {
											dosbOverlayStyle: value,
										} )
									}
								/>
							) }
						</div>
					</PanelBody>
				</InspectorControls>
			) }
		</>
	);
}

const withControls = createHigherOrderComponent(
	( BlockEdit ) => ( props ) => {
		if ( props.name !== BLOCK ) {
			return <BlockEdit { ...props } />;
		}

		return <NavigationEdit BlockEdit={ BlockEdit } { ...props } />;
	},
	'withNavStyleControls'
);

addFilter(
	'editor.BlockEdit',
	'designorbital-starter-blocks/nav-style/controls',
	withControls
);

function NavigationListBlock( { BlockListBlock, ...props } ) {
	const { attributes } = props;
	const isInOverlay = useIsInOverlay();
	const classes = clsx(
		props.className,
		dropdownApplies( attributes ) &&
			attributes.dosbDropdownStyle &&
			`dosb-nav-dropdown-${ attributes.dosbDropdownStyle }`,
		overlayApplies( attributes ) &&
			attributes.dosbOverlayStyle &&
			`dosb-nav-overlay-${ attributes.dosbOverlayStyle }`,
		isInOverlay && attributes.dosbDropdownStyle && 'dosb-nav-in-overlay'
	);

	return <BlockListBlock { ...props } className={ classes } />;
}

const withEditorClass = createHigherOrderComponent(
	( BlockListBlock ) => ( props ) => {
		if ( props.name !== BLOCK ) {
			return <BlockListBlock { ...props } />;
		}

		return (
			<NavigationListBlock
				BlockListBlock={ BlockListBlock }
				{ ...props }
			/>
		);
	},
	'withNavStyleEditorClass'
);

addFilter(
	'editor.BlockListBlock',
	'designorbital-starter-blocks/nav-style/editor-class',
	withEditorClass
);
