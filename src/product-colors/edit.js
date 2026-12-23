/**
 * WordPress dependencies
 */
import {
	InspectorControls,
	store as blockEditorStore,
	useBlockProps,
} from '@wordpress/block-editor';
import {
	ExternalLink,
	PanelBody,
	RangeControl,
	SelectControl,
	ToggleControl,
} from '@wordpress/components';
import { useEntityRecord } from '@wordpress/core-data';
import { useSelect } from '@wordpress/data';
import { __ } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import './editor.scss';

// Drawn as empty rings where there is no product, or no color, to show.
const EMPTY = [ {}, {}, {} ];

// Shown in the inserter's preview, where there is no product.
const SAMPLE = [
	{ color: '#1c1c1c' },
	{ color: '#c2410c' },
	{ color: '#2563eb' },
	{ color: '#e7d8c3' },
];

/**
 * Editor view: the colors of the product this copy of the block belongs to.
 *
 * The colors come with the product record (the `dosb_colors` field), which the
 * editor has already loaded for a Product Collection.
 *
 * @param {Object} props               Props.
 * @param {Object} props.attributes    Block attributes.
 * @param {Object} props.setAttributes Attribute setter.
 * @param {Object} props.context       Block context.
 * @return {Element} Block in the editor.
 */
export default function Edit( { attributes, setAttributes, context } ) {
	const { attribute, dotSize, dotGap, linkColors } = attributes;
	const { postId, postType } = context;
	const isProduct = !! postId && postType === 'product';
	const { record, hasResolved } = useEntityRecord(
		'postType',
		'product',
		postId,
		{ enabled: isProduct }
	);
	const groups = record?.dosb_colors ?? [];
	const isInserterPreview = useSelect(
		( select ) =>
			! isProduct &&
			select( blockEditorStore ).getSettings().isPreviewMode,
		[ isProduct ]
	);
	const productColors =
		( attribute
			? groups.find( ( group ) => group.attribute === attribute )
			: groups[ 0 ]
		)?.colors ?? [];
	const colors = isInserterPreview ? SAMPLE : productColors;
	const isEmpty = ! colors.length;
	const { productAttributes = [], attributesUrl = '' } =
		window.dosbProductColors ?? {};
	const blockProps = useBlockProps( {
		style: {
			'--dosb-product-colors-size': `${ dotSize }px`,
			'--dosb-product-colors-gap': `${ dotGap }px`,
		},
	} );

	return (
		<>
			<InspectorControls>
				<PanelBody
					title={ __( 'Colors', 'designorbital-starter-blocks' ) }
				>
					<SelectControl
						label={ __(
							'Product attribute',
							'designorbital-starter-blocks'
						) }
						value={ attribute }
						options={ [
							{
								label: __(
									'Automatic',
									'designorbital-starter-blocks'
								),
								value: '',
							},
							...productAttributes,
						] }
						onChange={ ( value ) =>
							setAttributes( { attribute: value } )
						}
						help={ __(
							'Automatic uses the first attribute of the product whose values have a color.',
							'designorbital-starter-blocks'
						) }
					/>
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __(
							'Link each color to the product',
							'designorbital-starter-blocks'
						) }
						checked={ linkColors }
						onChange={ ( value ) =>
							setAttributes( { linkColors: value } )
						}
						help={ __(
							'A click on a color opens the product with that color already chosen. Only for colors the shopper picks when buying. Works on the site, not in the editor. Keep 10px or more between the dots, so each is easy to tap.',
							'designorbital-starter-blocks'
						) }
					/>
					{ isProduct && hasResolved && isEmpty && (
						<p>
							{ __(
								'This product has no colors to show. The site shows nothing here.',
								'designorbital-starter-blocks'
							) }
						</p>
					) }
					{ attributesUrl && (
						<p>
							{ __(
								'Choose the color of each value under “Configure terms” of the attribute.',
								'designorbital-starter-blocks'
							) }{ ' ' }
							<ExternalLink href={ attributesUrl }>
								{ __(
									'Open product attributes',
									'designorbital-starter-blocks'
								) }
							</ExternalLink>
						</p>
					) }
				</PanelBody>
				<PanelBody
					title={ __( 'Dots', 'designorbital-starter-blocks' ) }
				>
					<RangeControl
						label={ __(
							'Size (px)',
							'designorbital-starter-blocks'
						) }
						value={ dotSize }
						onChange={ ( value ) =>
							setAttributes( { dotSize: value } )
						}
						min={ 8 }
						max={ 48 }
						initialPosition={ 14 }
						allowReset
						resetFallbackValue={ 14 }
					/>
					<RangeControl
						label={ __(
							'Space between (px)',
							'designorbital-starter-blocks'
						) }
						value={ dotGap }
						onChange={ ( value ) =>
							setAttributes( { dotGap: value } )
						}
						min={ 0 }
						max={ 32 }
						initialPosition={ 6 }
						allowReset
						resetFallbackValue={ 6 }
					/>
				</PanelBody>
			</InspectorControls>
			<div { ...blockProps }>
				<span
					className={
						isEmpty
							? 'dosb-product-colors__list is-empty'
							: 'dosb-product-colors__list'
					}
				>
					{ ( isEmpty ? EMPTY : colors ).map(
						( { color, image }, index ) => (
							<span
								key={ index }
								className="dosb-product-colors__dot"
								style={
									image
										? {
												backgroundImage: `url("${ image }")`,
											}
										: { backgroundColor: color }
								}
							/>
						)
					) }
				</span>
			</div>
		</>
	);
}
