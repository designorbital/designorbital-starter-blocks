/**
 * WordPress dependencies
 */
import {
	BlockControls,
	InspectorControls,
	useBlockProps,
	useInnerBlocksProps,
	store as blockEditorStore,
} from '@wordpress/block-editor';
import { createBlock } from '@wordpress/blocks';
import { ToolbarButton, ToolbarGroup } from '@wordpress/components';
import { useDispatch, useSelect } from '@wordpress/data';
import { useEffect, useState } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';
import { chevronLeft, chevronRight, plus } from '@wordpress/icons';
import clsx from 'clsx';

/**
 * Internal dependencies
 */
import { ArrowIcon } from '../shared/slider/icons';
import { SliderColors, SliderSettings } from '../shared/slider/settings-panel';
import {
	getSetting,
	getSliderClasses,
	getSliderLayout,
	getSliderStyle,
} from '../shared/slider/settings';

/**
 * Add-ons
 */
import * as addon from '@dosb/addons/slider/preview';

const SLIDE = 'designorbital-starter-blocks/slide';
const TEMPLATE = [ [ SLIDE ], [ SLIDE ], [ SLIDE ] ];

/**
 * Returns the preview of the arrows, pagination and pause button, placed as
 * on the front end. In the editor they move between slides; Swiper runs on
 * the front end only.
 *
 * @param {Object}                  props
 * @param {Object}                  props.settings Saved settings.
 * @param {number}                  props.active   Shown slide.
 * @param {number}                  props.count    Number of slides.
 * @param {(index: number) => void} props.show     Shows a slide.
 */
function getControls( { settings, active, count, show } ) {
	const get = ( key ) => getSetting( settings, key );
	const layout = getSliderLayout( settings );

	const arrow = ( direction, label, step ) => (
		<button
			key={ direction }
			type="button"
			className={ `dosb-slider__arrow dosb-slider__arrow--${ direction }` }
			aria-label={ label }
			onClick={ () => show( active + step ) }
		>
			<ArrowIcon icon={ get( 'arrowIcon' ) } />
		</button>
	);

	const dots = (
		<div key="pagination" className="dosb-slider__pagination">
			{ Array.from( { length: count }, ( _, index ) => (
				<button
					key={ index }
					type="button"
					className={ clsx( 'dosb-slider__dot', {
						'dosb-slider__dot--active': index === active,
					} ) }
					aria-label={ sprintf(
						/* translators: %d: slide number. */
						__( 'Go to slide %d', 'designorbital-starter-blocks' ),
						index + 1
					) }
					onClick={ () => show( index ) }
				/>
			) ) }
		</div>
	);

	const parts = {
		prev: arrow(
			'prev',
			__( 'Previous slide', 'designorbital-starter-blocks' ),
			-1
		),
		next: arrow(
			'next',
			__( 'Next slide', 'designorbital-starter-blocks' ),
			1
		),
		pagination:
			addon.paginationPreview?.( get( 'pagination' ), active, count ) ??
			dots,
		pause: (
			<span key="pause" className="dosb-slider__pause" aria-hidden="true">
				<svg viewBox="0 0 24 24">
					<path
						d="M8 5v14M16 5v14"
						fill="none"
						stroke="currentColor"
						strokeWidth="2.5"
						strokeLinecap="round"
					/>
				</svg>
			</span>
		),
	};

	const render = ( list ) =>
		list.map( ( part, index ) =>
			typeof part === 'string' ? (
				( parts[ part ] ?? null )
			) : (
				<div key={ `group-${ index }` } className={ part.class }>
					{ render( part.parts ) }
				</div>
			)
		);

	const row = ( bar, where ) =>
		bar ? (
			<div
				className={ clsx(
					'dosb-slider__bar',
					`dosb-slider__bar--${ where }`,
					bar.class
				) }
			>
				{ render( bar.parts ) }
			</div>
		) : null;

	return {
		above: row( layout.above, 'above' ),
		stage: render( layout.stage ),
		below: row( layout.below, 'below' ),
	};
}

export default function Edit( { attributes, setAttributes, clientId } ) {
	const settings = attributes.settings ?? {};
	const [ index, setIndex ] = useState( 0 );

	const { slides, selectedSlide } = useSelect(
		( select ) => {
			const { getBlockOrder, getBlockParents, getSelectedBlockClientId } =
				select( blockEditorStore );
			const order = getBlockOrder( clientId );
			const selected = getSelectedBlockClientId();
			let slide = null;

			if ( selected && order.includes( selected ) ) {
				slide = selected;
			} else if ( selected ) {
				const parents = getBlockParents( selected );
				slide = order.find( ( id ) => parents.includes( id ) ) ?? null;
			}

			return { slides: order, selectedSlide: slide };
		},
		[ clientId ]
	);

	const { insertBlock, selectBlock } = useDispatch( blockEditorStore );
	const count = slides.length;
	const active = Math.min( index, Math.max( 0, count - 1 ) );

	// Selecting a slide, or a block inside it, brings that slide into view.
	useEffect( () => {
		const position = slides.indexOf( selectedSlide );

		if ( position >= 0 ) {
			setIndex( position );
		}
	}, [ selectedSlide, slides ] );

	const show = ( next ) =>
		setIndex( ( next + count ) % Math.max( count, 1 ) );

	const addSlide = () => {
		insertBlock( createBlock( SLIDE ), active + 1, clientId );
		setIndex( active + 1 );
	};

	const updateSettings = ( next ) => setAttributes( { settings: next } );

	const blockProps = useBlockProps( {
		className: clsx( getSliderClasses( settings ) ),
		style: getSliderStyle( settings ),
	} );

	const innerBlocksProps = useInnerBlocksProps(
		{
			className: 'dosb-slider__track',
			style: { '--dosb-slider-index': active },
		},
		{
			template: TEMPLATE,
			orientation: 'horizontal',
			renderAppender: false,
		}
	);

	const controls = getControls( { settings, active, count, show } );

	return (
		<>
			<BlockControls group="block">
				<ToolbarGroup>
					<ToolbarButton
						icon={ chevronLeft }
						label={ __(
							'Previous slide',
							'designorbital-starter-blocks'
						) }
						onClick={ () => show( active - 1 ) }
						disabled={ count < 2 }
					/>
					<ToolbarButton
						label={ __(
							'Select this slide',
							'designorbital-starter-blocks'
						) }
						showTooltip
						onClick={ () =>
							slides[ active ] && selectBlock( slides[ active ] )
						}
					>
						{ sprintf(
							/* translators: 1: number of the slide shown, 2: number of slides. */
							__( '%1$d / %2$d', 'designorbital-starter-blocks' ),
							count ? active + 1 : 0,
							count
						) }
					</ToolbarButton>
					<ToolbarButton
						icon={ chevronRight }
						label={ __(
							'Next slide',
							'designorbital-starter-blocks'
						) }
						onClick={ () => show( active + 1 ) }
						disabled={ count < 2 }
					/>
					<ToolbarButton
						icon={ plus }
						label={ __(
							'Add slide',
							'designorbital-starter-blocks'
						) }
						onClick={ addSlide }
					/>
				</ToolbarGroup>
			</BlockControls>

			<InspectorControls>
				<SliderSettings
					settings={ settings }
					onChange={ updateSettings }
				/>
			</InspectorControls>
			<SliderColors
				settings={ settings }
				onChange={ updateSettings }
				clientId={ clientId }
				attribute="settings"
			/>

			<div { ...blockProps }>
				{ controls.above }
				<div className="dosb-slider__stage">
					<div className="dosb-slider__viewport">
						<div { ...innerBlocksProps } />
					</div>
					{ controls.stage }
				</div>
				{ controls.below }
			</div>
		</>
	);
}
