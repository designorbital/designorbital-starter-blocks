/**
 * Navigation Breakpoint: choose where the Navigation block shows its full menu.
 * The class on the front end is added in includes/extensions/nav-breakpoint.php.
 */

/**
 * WordPress dependencies
 */
import { InspectorControls } from '@wordpress/block-editor';
import { PanelBody, SelectControl, ToggleControl } from '@wordpress/components';
import { createHigherOrderComponent } from '@wordpress/compose';
import { addFilter } from '@wordpress/hooks';
import { __, sprintf } from '@wordpress/i18n';
import clsx from 'clsx';

/**
 * Internal dependencies
 */
import { BREAKPOINT_LABELS } from '../shared/breakpoint-labels';
import ClearAttributes from '../shared/clear-attributes';

const BLOCK = 'core/navigation';
const DEFAULT_BREAKPOINT = 'medium';

const OPTIONS = Object.entries( window.dosbBreakpoints ).map(
	( [ name, width ] ) => ( {
		value: name,
		label: sprintf(
			/* translators: 1: breakpoint name, 2: width in pixels. */
			__( '%1$s (%2$dpx)', 'designorbital-starter-blocks' ),
			BREAKPOINT_LABELS[ name ],
			width
		),
	} )
);

// The block only has two menu states to choose between in "Mobile" mode.
const appliesTo = ( name, attributes ) =>
	name === BLOCK && attributes.overlayMenu === 'mobile';

addFilter(
	'blocks.registerBlockType',
	'designorbital-starter-blocks/nav-breakpoint/attribute',
	( settings, name ) =>
		name === BLOCK
			? {
					...settings,
					attributes: {
						...settings.attributes,
						dosbFullMenuFrom: { type: 'string', default: '' },
					},
				}
			: settings
);

const withControls = createHigherOrderComponent(
	( BlockEdit ) => ( props ) => {
		if ( ! appliesTo( props.name, props.attributes ) ) {
			return (
				<>
					<BlockEdit { ...props } />
					{ props.name === BLOCK &&
						!! props.attributes.dosbFullMenuFrom && (
							<ClearAttributes
								names={ [ 'dosbFullMenuFrom' ] }
								setAttributes={ props.setAttributes }
							/>
						) }
				</>
			);
		}

		const { attributes, setAttributes } = props;
		const breakpoint = attributes.dosbFullMenuFrom;

		return (
			<>
				<BlockEdit { ...props } />
				<InspectorControls>
					<PanelBody
						title={ __(
							'Menu Breakpoint (DesignOrbital)',
							'designorbital-starter-blocks'
						) }
						initialOpen={ false }
					>
						<ToggleControl
							__nextHasNoMarginBottom
							label={ __(
								'Custom breakpoint',
								'designorbital-starter-blocks'
							) }
							help={
								breakpoint
									? undefined
									: __(
											'Off: the block follows WordPress.',
											'designorbital-starter-blocks'
										)
							}
							checked={ !! breakpoint }
							onChange={ ( isOn ) =>
								setAttributes( {
									dosbFullMenuFrom: isOn
										? DEFAULT_BREAKPOINT
										: '',
								} )
							}
						/>
						{ !! breakpoint && (
							<SelectControl
								__next40pxDefaultSize
								__nextHasNoMarginBottom
								label={ __(
									'Show full menu from',
									'designorbital-starter-blocks'
								) }
								help={ __(
									'Narrower screens show the overlay menu.',
									'designorbital-starter-blocks'
								) }
								value={ breakpoint }
								options={ OPTIONS }
								onChange={ ( value ) =>
									setAttributes( {
										dosbFullMenuFrom: value,
									} )
								}
							/>
						) }
					</PanelBody>
				</InspectorControls>
			</>
		);
	},
	'withNavBreakpointControls'
);

addFilter(
	'editor.BlockEdit',
	'designorbital-starter-blocks/nav-breakpoint/controls',
	withControls
);

const withEditorClass = createHigherOrderComponent(
	( BlockListBlock ) => ( props ) => {
		const breakpoint = props.attributes.dosbFullMenuFrom;

		if ( ! breakpoint || ! appliesTo( props.name, props.attributes ) ) {
			return <BlockListBlock { ...props } />;
		}

		return (
			<BlockListBlock
				{ ...props }
				className={ clsx(
					props.className,
					`dosb-nav-from-${ breakpoint }`
				) }
			/>
		);
	},
	'withNavBreakpointEditorClass'
);

addFilter(
	'editor.BlockListBlock',
	'designorbital-starter-blocks/nav-breakpoint/editor-class',
	withEditorClass
);
