/**
 * WordPress dependencies
 */
import { useEffect, useMemo, useRef, useState } from '@wordpress/element';
import { BlockPreview } from '@wordpress/block-editor';
import { parse } from '@wordpress/blocks';
import { Button, Spinner } from '@wordpress/components';
import { Icon, check } from '@wordpress/icons';
import { __ } from '@wordpress/i18n';
import clsx from 'clsx';

/**
 * Internal dependencies
 */
import { loadContent, requestPreviewTurn } from './library-content';

/**
 * A preview: an item the library shows as a picture and cannot insert, with
 * a link to where it can be had.
 *
 * @param {Object}  props            Props.
 * @param {Object}  props.item       Library item.
 * @param {Element} props.badge      Badge for the footer.
 * @param {string}  props.upgradeUrl Link for the button.
 */
function PreviewCard( { item, badge, upgradeUrl } ) {
	return (
		<div className="dosb-card is-preview">
			<div className="dosb-card__preview">
				{ item.screenshot ? (
					<img
						className="dosb-card__screenshot"
						src={ item.screenshot }
						alt=""
						loading="lazy"
						decoding="async"
					/>
				) : (
					<span className="dosb-card__preview-state">
						{ __(
							'Preview unavailable',
							'designorbital-starter-blocks'
						) }
					</span>
				) }
			</div>
			{ upgradeUrl && (
				<div className="dosb-card__overlay">
					<Button
						variant="primary"
						href={ upgradeUrl }
						target="_blank"
						rel="noopener noreferrer"
					>
						{ __( 'Upgrade', 'designorbital-starter-blocks' ) }
						<span className="screen-reader-text">
							{
								/* translators: Accessibility text. */
								__(
									'(opens in a new tab)',
									'designorbital-starter-blocks'
								)
							}
						</span>
					</Button>
				</div>
			) }
			<div className="dosb-card__footer">
				<span className="dosb-card__title">{ item.title }</span>
				{ badge }
			</div>
		</div>
	);
}

/**
 * One pattern or page. The content is loaded the first time the card nears
 * the viewport; the preview is drawn on the card's turn (one card at a time)
 * and stays mounted afterwards, so scrolling back is instant.
 *
 * @param {Object}     props                Props.
 * @param {string}     props.type           Either `patterns` or `pages`.
 * @param {Object}     props.item           Library item.
 * @param {Element}    props.badge          Badge for the footer.
 * @param {string}     props.upgradeUrl     Link shown on previews.
 * @param {boolean}    props.isSelected     Whether the card is selected.
 * @param {number}     props.selectionIndex Selection order, or 0 to show a check.
 * @param {() => void} props.onToggle       Called when the card is activated.
 */
export default function LibraryCard( props ) {
	return props.item.preview ? (
		<PreviewCard { ...props } />
	) : (
		<InsertableCard { ...props } />
	);
}

function InsertableCard( {
	type,
	item,
	badge,
	isSelected,
	selectionIndex,
	onToggle,
} ) {
	const ref = useRef( null );
	const [ hasLoaded, setHasLoaded ] = useState( false );
	const [ content, setContent ] = useState( null );
	const [ hasFailed, setHasFailed ] = useState( false );
	const blocks = useMemo(
		() => ( content ? parse( content ) : [] ),
		[ content ]
	);
	const [ canDraw, setCanDraw ] = useState( false );
	const endTurn = useRef( null );

	// Waits for this card's turn to draw its preview, so previews appear one
	// by one in order instead of all at once.
	useEffect( () => {
		if ( ! content ) {
			return;
		}

		const cancel = requestPreviewTurn( ( done ) => {
			endTurn.current = done;
			setCanDraw( true );
		} );

		return cancel;
	}, [ content ] );

	// The turn ends once the preview has been drawn and painted.
	useEffect( () => {
		if ( ! canDraw ) {
			return;
		}

		let frame = window.requestAnimationFrame( () => {
			frame = window.requestAnimationFrame( () => endTurn.current?.() );
		} );

		return () => window.cancelAnimationFrame( frame );
	}, [ canDraw ] );

	useEffect( () => {
		if ( ! hasLoaded ) {
			return;
		}

		let isCurrent = true;

		loadContent( type, item.slug )
			.then( ( markup ) => isCurrent && setContent( markup ) )
			.catch( () => isCurrent && setHasFailed( true ) );

		return () => {
			isCurrent = false;
		};
	}, [ hasLoaded, type, item.slug ] );

	useEffect( () => {
		const observer = new window.IntersectionObserver(
			( [ entry ], self ) => {
				if ( entry.isIntersecting ) {
					setHasLoaded( true );
					self.disconnect();
				}
			},
			{ rootMargin: '300px' }
		);

		observer.observe( ref.current );

		return () => observer.disconnect();
	}, [] );

	const handleKeyDown = ( event ) => {
		if ( event.key === 'Enter' || event.key === ' ' ) {
			event.preventDefault();
			onToggle();
		}
	};

	return (
		<div
			ref={ ref }
			className={ clsx( 'dosb-card', { 'is-selected': isSelected } ) }
			role="button"
			tabIndex={ 0 }
			aria-pressed={ isSelected }
			onClick={ onToggle }
			onKeyDown={ handleKeyDown }
		>
			<div className="dosb-card__preview" aria-hidden="true">
				{ canDraw && (
					<BlockPreview blocks={ blocks } viewportWidth={ 1280 } />
				) }
				{ hasLoaded && ! canDraw && (
					<span className="dosb-card__preview-state">
						{ hasFailed ? (
							__(
								'Preview unavailable',
								'designorbital-starter-blocks'
							)
						) : (
							<Spinner />
						) }
					</span>
				) }
			</div>
			{ isSelected && (
				<span className="dosb-card__marker">
					{ selectionIndex || <Icon icon={ check } size={ 18 } /> }
				</span>
			) }
			<div className="dosb-card__footer">
				<span className="dosb-card__title">{ item.title }</span>
				{ badge }
			</div>
		</div>
	);
}
