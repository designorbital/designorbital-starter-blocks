/**
 * WordPress dependencies
 */
import {
	BlockControls,
	InspectorControls,
	MediaPlaceholder,
	MediaReplaceFlow,
	store as blockEditorStore,
	useBlockProps,
} from '@wordpress/block-editor';
import {
	PanelBody,
	RangeControl,
	SelectControl,
	TextControl,
	TextareaControl,
	ToggleControl,
	/* eslint-disable @wordpress/no-unsafe-wp-apis */
	__experimentalToggleGroupControl as ToggleGroupControl,
	__experimentalToggleGroupControlOption as ToggleGroupControlOption,
	/* eslint-enable @wordpress/no-unsafe-wp-apis */
} from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { __ } from '@wordpress/i18n';
import clsx from 'clsx';

/**
 * Add-ons
 */
import * as addon from '@dosb/addons/image-comparison/editor';

const ALLOWED = [ 'image' ];

/**
 * Returns the attributes for a chosen image.
 *
 * @param {string} which Either `before` or `after`.
 * @param {Object} media Chosen media, or `{ url }` for a URL.
 * @return {Object} Attributes.
 */
const imageAttributes = ( which, media ) => ( {
	[ `${ which }Id` ]: media.id ?? undefined,
	[ `${ which }Url` ]: media.url ?? '',
	[ `${ which }Alt` ]: media.alt ?? '',
} );

export default function Edit( { attributes, setAttributes } ) {
	const {
		beforeId,
		beforeUrl,
		beforeAlt,
		afterId,
		afterUrl,
		afterAlt,
		sizeSlug,
		position,
		direction,
		showLabels,
		beforeLabel,
		afterLabel,
	} = attributes;
	const vertical = direction === 'vertical';
	const imageSizes = useSelect(
		( select ) => select( blockEditorStore ).getSettings().imageSizes ?? [],
		[]
	);

	// Classes and styles an add-on adds to the wrapper.
	const extra = addon.getWrapperProps?.( attributes ) ?? {};

	const blockProps = useBlockProps( {
		className: clsx( 'dosb-image-comparison', extra.className, {
			'is-vertical': vertical,
		} ),
		style: extra.style,
	} );

	const labels = {
		before: beforeLabel || __( 'Before', 'designorbital-starter-blocks' ),
		after: afterLabel || __( 'After', 'designorbital-starter-blocks' ),
	};

	const placeholder = ( which, title ) => (
		<MediaPlaceholder
			labels={ { title } }
			allowedTypes={ ALLOWED }
			accept="image/*"
			onSelect={ ( media ) =>
				setAttributes( imageAttributes( which, media ) )
			}
			onSelectURL={ ( url ) =>
				setAttributes( imageAttributes( which, { url } ) )
			}
		/>
	);

	if ( ! beforeUrl || ! afterUrl ) {
		return (
			<div { ...blockProps }>
				<div className="dosb-image-comparison__placeholders">
					{ ! beforeUrl &&
						placeholder(
							'before',
							__( 'Before image', 'designorbital-starter-blocks' )
						) }
					{ ! afterUrl &&
						placeholder(
							'after',
							__( 'After image', 'designorbital-starter-blocks' )
						) }
				</div>
			</div>
		);
	}

	return (
		<>
			<BlockControls group="other">
				<MediaReplaceFlow
					name={ __(
						'Replace before',
						'designorbital-starter-blocks'
					) }
					mediaId={ beforeId }
					mediaURL={ beforeUrl }
					allowedTypes={ ALLOWED }
					accept="image/*"
					onSelect={ ( media ) =>
						setAttributes( imageAttributes( 'before', media ) )
					}
					onSelectURL={ ( url ) =>
						setAttributes( imageAttributes( 'before', { url } ) )
					}
				/>
				<MediaReplaceFlow
					name={ __(
						'Replace after',
						'designorbital-starter-blocks'
					) }
					mediaId={ afterId }
					mediaURL={ afterUrl }
					allowedTypes={ ALLOWED }
					accept="image/*"
					onSelect={ ( media ) =>
						setAttributes( imageAttributes( 'after', media ) )
					}
					onSelectURL={ ( url ) =>
						setAttributes( imageAttributes( 'after', { url } ) )
					}
				/>
			</BlockControls>

			<InspectorControls>
				<PanelBody
					title={ __( 'Comparison', 'designorbital-starter-blocks' ) }
				>
					<ToggleGroupControl
						__next40pxDefaultSize
						__nextHasNoMarginBottom
						isBlock
						label={ __(
							'Direction',
							'designorbital-starter-blocks'
						) }
						value={ direction }
						onChange={ ( value ) =>
							setAttributes( { direction: value } )
						}
					>
						<ToggleGroupControlOption
							value="horizontal"
							label={ __(
								'Side by side',
								'designorbital-starter-blocks'
							) }
						/>
						<ToggleGroupControlOption
							value="vertical"
							label={ __(
								'Top and bottom',
								'designorbital-starter-blocks'
							) }
						/>
					</ToggleGroupControl>
					<RangeControl
						__next40pxDefaultSize
						__nextHasNoMarginBottom
						label={ __(
							'Start position (%)',
							'designorbital-starter-blocks'
						) }
						value={ position }
						min={ 0 }
						max={ 100 }
						onChange={ ( value ) =>
							setAttributes( { position: value ?? 50 } )
						}
					/>
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __(
							'Show labels',
							'designorbital-starter-blocks'
						) }
						checked={ showLabels }
						onChange={ ( value ) =>
							setAttributes( { showLabels: value } )
						}
					/>
					{ showLabels && (
						<>
							<TextControl
								__next40pxDefaultSize
								__nextHasNoMarginBottom
								label={ __(
									'First image label',
									'designorbital-starter-blocks'
								) }
								placeholder={ __(
									'Before',
									'designorbital-starter-blocks'
								) }
								value={ beforeLabel }
								onChange={ ( value ) =>
									setAttributes( { beforeLabel: value } )
								}
							/>
							<TextControl
								__next40pxDefaultSize
								__nextHasNoMarginBottom
								label={ __(
									'Second image label',
									'designorbital-starter-blocks'
								) }
								placeholder={ __(
									'After',
									'designorbital-starter-blocks'
								) }
								value={ afterLabel }
								onChange={ ( value ) =>
									setAttributes( { afterLabel: value } )
								}
							/>
						</>
					) }
					{ addon.ComparisonControls && (
						<addon.ComparisonControls
							attributes={ attributes }
							setAttributes={ setAttributes }
						/>
					) }
				</PanelBody>

				<PanelBody
					title={ __( 'Images', 'designorbital-starter-blocks' ) }
				>
					<SelectControl
						__next40pxDefaultSize
						__nextHasNoMarginBottom
						label={ __(
							'Image size',
							'designorbital-starter-blocks'
						) }
						help={ __(
							'Applies to images from the Media Library.',
							'designorbital-starter-blocks'
						) }
						value={ sizeSlug }
						options={ imageSizes.map( ( size ) => ( {
							value: size.slug,
							label: size.name,
						} ) ) }
						onChange={ ( value ) =>
							setAttributes( { sizeSlug: value } )
						}
					/>
					<TextareaControl
						__nextHasNoMarginBottom
						label={ __(
							'First image alternative text',
							'designorbital-starter-blocks'
						) }
						help={ __(
							'Describe the image for people who cannot see it.',
							'designorbital-starter-blocks'
						) }
						value={ beforeAlt }
						onChange={ ( value ) =>
							setAttributes( { beforeAlt: value } )
						}
					/>
					<TextareaControl
						__nextHasNoMarginBottom
						label={ __(
							'Second image alternative text',
							'designorbital-starter-blocks'
						) }
						value={ afterAlt }
						onChange={ ( value ) =>
							setAttributes( { afterAlt: value } )
						}
					/>
				</PanelBody>

				{ addon.Panels && (
					<addon.Panels
						attributes={ attributes }
						setAttributes={ setAttributes }
					/>
				) }
			</InspectorControls>

			<figure { ...blockProps }>
				<div
					className="dosb-image-comparison__frame"
					style={ {
						'--dosb-image-comparison-position': `${ position }%`,
					} }
				>
					<img
						className="dosb-image-comparison__image dosb-image-comparison__after"
						src={ afterUrl }
						alt={ afterAlt }
					/>
					<img
						className="dosb-image-comparison__image dosb-image-comparison__before"
						src={ beforeUrl }
						alt={ beforeAlt }
					/>
					{ showLabels && (
						<>
							<span className="dosb-image-comparison__label dosb-image-comparison__label--before">
								{ labels.before }
							</span>
							<span className="dosb-image-comparison__label dosb-image-comparison__label--after">
								{ labels.after }
							</span>
						</>
					) }
					<span className="dosb-image-comparison__handle">
						<span className="dosb-image-comparison__knob">
							<svg
								xmlns="http://www.w3.org/2000/svg"
								viewBox="0 0 24 24"
								focusable="false"
							>
								<path
									d="M9 7l-5 5 5 5M15 7l5 5-5 5"
									fill="none"
									stroke="currentColor"
									strokeWidth="2"
									strokeLinecap="round"
									strokeLinejoin="round"
								/>
							</svg>
						</span>
					</span>
				</div>
			</figure>
		</>
	);
}
