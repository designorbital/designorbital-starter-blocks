/**
 * Button Icon: an icon from WordPress's icon library before or after the text
 * of a Button. The icon on the front end is added in
 * includes/extensions/button-icon.php.
 */

/**
 * WordPress dependencies
 */
import { InspectorControls } from '@wordpress/block-editor';
import {
	Button,
	Dropdown,
	PanelBody,
	RangeControl,
	SelectControl,
} from '@wordpress/components';
import { createHigherOrderComponent } from '@wordpress/compose';
import { store as coreStore } from '@wordpress/core-data';
import { useSelect } from '@wordpress/data';
import { addFilter } from '@wordpress/hooks';
import { __, sprintf } from '@wordpress/i18n';
import clsx from 'clsx';

/**
 * Internal dependencies
 */
import IconPicker, { IconImage } from './icon-picker';
import './editor.scss';
import './style.scss';

const BLOCK = 'core/button';
const DEFAULT_SIZE = 1.25;
const DEFAULT_GAP = 0.5;

// Arrows point the other way on right-to-left sites. Must match button-icon.php.
const DIRECTIONAL =
	/\/(?:(?:arrow|chevron)-(?:[a-z]+-)*(?:left|right)(?:-small)?|next|previous)$/;

// One request for the whole library, shared by every Button on the page.
const useIcons = ( isNeeded = true ) =>
	useSelect(
		( select ) =>
			isNeeded
				? select( coreStore ).getEntityRecords( 'root', 'icon' )
				: null,
		[ isNeeded ]
	);

addFilter(
	'blocks.registerBlockType',
	'designorbital-starter-blocks/button-icon/attribute',
	( settings, name ) =>
		name === BLOCK
			? {
					...settings,
					attributes: {
						...settings.attributes,
						dosbButtonIcon: { type: 'object' },
					},
				}
			: settings
);

function IconPanel( { value, onChange } ) {
	const icons = useIcons();
	const current = icons?.find( ( { name } ) => name === value?.name );

	// Only what differs from the default is saved.
	const update = ( changes ) =>
		onChange(
			Object.fromEntries(
				Object.entries( { ...value, ...changes } ).filter(
					( [ , setting ] ) => setting !== undefined
				)
			)
		);

	return (
		<PanelBody
			title={ __(
				'Icon (DesignOrbital)',
				'designorbital-starter-blocks'
			) }
			initialOpen={ false }
		>
			<div className="dosb-button-icon-controls">
				<div className="dosb-button-icon-choose">
					<Dropdown
						popoverProps={ { placement: 'left-start' } }
						renderToggle={ ( { isOpen, onToggle } ) => (
							<Button
								__next40pxDefaultSize
								variant="secondary"
								aria-expanded={ isOpen }
								aria-label={
									current
										? sprintf(
												/* translators: %s: Icon name. */
												__(
													'Change icon: %s',
													'designorbital-starter-blocks'
												),
												current.label
											)
										: undefined
								}
								onClick={ onToggle }
							>
								{ current && <IconImage icon={ current } /> }
								{ current?.label ??
									value?.name ??
									__(
										'Choose icon',
										'designorbital-starter-blocks'
									) }
							</Button>
						) }
						renderContent={ ( { onClose } ) => (
							<IconPicker
								icons={ icons }
								value={ value?.name }
								onChange={ ( name ) => {
									update( { name } );
									onClose();
								} }
							/>
						) }
					/>
					{ value?.name && (
						<Button
							__next40pxDefaultSize
							variant="tertiary"
							isDestructive
							onClick={ () => onChange( undefined ) }
						>
							{ __( 'Remove', 'designorbital-starter-blocks' ) }
						</Button>
					) }
				</div>
				{ value?.name && (
					<>
						<SelectControl
							__next40pxDefaultSize
							__nextHasNoMarginBottom
							label={ __(
								'Position',
								'designorbital-starter-blocks'
							) }
							value={ value.position ?? 'after' }
							options={ [
								{
									value: 'before',
									label: __(
										'Before the text',
										'designorbital-starter-blocks'
									),
								},
								{
									value: 'after',
									label: __(
										'After the text',
										'designorbital-starter-blocks'
									),
								},
							] }
							onChange={ ( position ) =>
								update( {
									position:
										position === 'before'
											? position
											: undefined,
								} )
							}
						/>
						<RangeControl
							__next40pxDefaultSize
							__nextHasNoMarginBottom
							label={ __(
								'Size (em)',
								'designorbital-starter-blocks'
							) }
							help={ __(
								'1 is the size of the button’s text.',
								'designorbital-starter-blocks'
							) }
							min={ 0.5 }
							max={ 3 }
							step={ 0.05 }
							allowReset
							resetFallbackValue={ DEFAULT_SIZE }
							value={ value.size ?? DEFAULT_SIZE }
							onChange={ ( size ) =>
								update( {
									size:
										size === DEFAULT_SIZE
											? undefined
											: size,
								} )
							}
						/>
						<RangeControl
							__next40pxDefaultSize
							__nextHasNoMarginBottom
							label={ __(
								'Gap (em)',
								'designorbital-starter-blocks'
							) }
							min={ 0 }
							max={ 2 }
							step={ 0.05 }
							allowReset
							resetFallbackValue={ DEFAULT_GAP }
							value={ value.gap ?? DEFAULT_GAP }
							onChange={ ( gap ) =>
								update( {
									gap: gap === DEFAULT_GAP ? undefined : gap,
								} )
							}
						/>
					</>
				) }
			</div>
		</PanelBody>
	);
}

const withControls = createHigherOrderComponent(
	( BlockEdit ) => ( props ) => {
		if ( props.name !== BLOCK ) {
			return <BlockEdit { ...props } />;
		}

		return (
			<>
				<BlockEdit { ...props } />
				{ props.isSelected && (
					<InspectorControls>
						<IconPanel
							value={ props.attributes.dosbButtonIcon }
							onChange={ ( dosbButtonIcon ) =>
								props.setAttributes( { dosbButtonIcon } )
							}
						/>
					</InspectorControls>
				) }
			</>
		);
	},
	'withButtonIconControls'
);

addFilter(
	'editor.BlockEdit',
	'designorbital-starter-blocks/button-icon/controls',
	withControls
);

// The canvas draws the icon with CSS, from a class and variables on the wrapper.
// Used for every Button, with or without an icon: changing the component around
// a block would draw it anew and close the open panel.
function ButtonWithIcon( { BlockListBlock, ...props } ) {
	const { name, position, size, gap } = props.attributes.dosbButtonIcon ?? {};
	const icon = useIcons( !! name )?.find( ( item ) => item.name === name );

	if ( ! icon ) {
		return <BlockListBlock { ...props } />;
	}

	return (
		<BlockListBlock
			{ ...props }
			className={ clsx( props.className, 'dosb-has-button-icon', {
				'dosb-has-button-icon--before': position === 'before',
				'dosb-has-button-icon--directional': DIRECTIONAL.test( name ),
			} ) }
			wrapperProps={ {
				...props.wrapperProps,
				style: {
					...props.wrapperProps?.style,
					'--dosb-button-icon': `url("data:image/svg+xml,${ encodeURIComponent(
						icon.content
					) }")`,
					'--dosb-button-icon-size':
						size === undefined ? undefined : `${ size }em`,
					'--dosb-button-icon-gap':
						gap === undefined ? undefined : `${ gap }em`,
				},
			} }
		/>
	);
}

const withEditorIcon = createHigherOrderComponent(
	( BlockListBlock ) => ( props ) =>
		props.name === BLOCK ? (
			<ButtonWithIcon { ...props } BlockListBlock={ BlockListBlock } />
		) : (
			<BlockListBlock { ...props } />
		),
	'withButtonIconPreview'
);

addFilter(
	'editor.BlockListBlock',
	'designorbital-starter-blocks/button-icon/preview',
	withEditorIcon
);
