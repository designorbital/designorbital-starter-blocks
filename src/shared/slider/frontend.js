/**
 * Starts every slider on the page.
 *
 * The options come from dosb_slider_swiper_options() in includes/slider.php.
 * Only the Swiper modules in use are bundled; add-ons can add their own
 * modules, styles and behaviour.
 */

/**
 * External dependencies
 */
import Swiper from 'swiper';
import {
	A11y,
	Autoplay,
	Keyboard,
	Navigation,
	Pagination,
} from 'swiper/modules';

/**
 * Internal dependencies
 */
import './style.scss';

/**
 * Add-ons
 */
import * as addon from '@dosb/addons/slider/frontend';

const MODULES = [
	A11y,
	Autoplay,
	Keyboard,
	Navigation,
	Pagination,
	...( addon.MODULES ?? [] ),
];

/**
 * Returns the largest value an option takes at any screen size.
 *
 * @param {Object} options Swiper options.
 * @param {string} key     Option name.
 * @return {number} Largest value.
 */
const largest = ( options, key ) =>
	Math.max(
		options[ key ] ?? 1,
		...Object.values( options.breakpoints ?? {} ).map(
			( breakpoint ) => breakpoint[ key ] ?? 1
		)
	);

/**
 * Starts one slider.
 *
 * @param {HTMLElement} root The slider's outer element.
 */
function startSlider( root ) {
	const viewport = root.querySelector(
		':scope > .dosb-slider__stage > .dosb-slider__viewport'
	);

	if ( ! viewport || viewport.swiper ) {
		return;
	}

	let options;

	try {
		options = JSON.parse( root.dataset.dosbSlider );
	} catch {
		return;
	}

	// A control of this slider, not of a slider inside one of its slides.
	const find = ( selector ) =>
		[ ...root.querySelectorAll( selector ) ].find(
			( element ) =>
				! viewport.contains( element ) &&
				element.closest( '.dosb-slider' ) === root
		) ?? null;
	const slideCount = viewport.querySelectorAll(
		':scope > .swiper-wrapper > .swiper-slide'
	).length;
	const pauseButton = find( '.dosb-slider__pause' );
	const i18n = window.dosbSliderI18n ?? {};

	// Looping needs more slides than fit on screen; rewind instead.
	if (
		options.loop &&
		slideCount <
			largest( options, 'slidesPerView' ) +
				largest( options, 'slidesPerGroup' )
	) {
		delete options.loop;
		options.rewind = true;
	}

	// Nothing moves by itself for visitors who ask for less motion.
	if (
		options.autoplay &&
		window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches
	) {
		delete options.autoplay;
		pauseButton?.remove();
	}

	if ( options.navigation ) {
		options.navigation = {
			prevEl: find( '.dosb-slider__arrow--prev' ),
			nextEl: find( '.dosb-slider__arrow--next' ),
			disabledClass: 'is-disabled',
			lockClass: 'is-locked',
		};
	}

	// Our own class names, so Swiper CSS that a theme or another plugin loads
	// cannot move or restyle the pagination.
	if ( options.pagination ) {
		options.pagination = {
			...options.pagination,
			el: find( '.dosb-slider__pagination' ),
			clickable: true,
			bulletElement: 'button',
			bulletClass: 'dosb-slider__dot',
			bulletActiveClass: 'dosb-slider__dot--active',
			modifierClass: 'dosb-slider__pagination--',
			currentClass: 'dosb-slider__pagination-current',
			totalClass: 'dosb-slider__pagination-total',
			clickableClass: 'dosb-slider__pagination--clickable',
			horizontalClass: 'dosb-slider__pagination--horizontal',
			verticalClass: 'dosb-slider__pagination--vertical',
			hiddenClass: 'dosb-slider__pagination--hidden',
			paginationDisabledClass: 'dosb-slider__pagination--disabled',
			lockClass: 'is-locked',
		};
	}

	addon.beforeStart?.( root, options, find );

	const swiper = new Swiper( viewport, {
		...options,
		modules: MODULES,
		// Recalculates sizes when a slider inside hidden tabs is shown.
		observer: true,
		observeParents: true,
		keyboard: { enabled: true, onlyInViewport: true },
		a11y: {
			prevSlideMessage: i18n.prevSlideMessage,
			nextSlideMessage: i18n.nextSlideMessage,
			firstSlideMessage: i18n.firstSlideMessage,
			lastSlideMessage: i18n.lastSlideMessage,
			paginationBulletMessage: i18n.paginationBulletMessage,
			slideLabelMessage: i18n.slideLabelMessage,
			containerRoleDescriptionMessage: i18n.containerRoleDescription,
			itemRoleDescriptionMessage: i18n.itemRoleDescription,
		},
	} );

	pauseButton?.addEventListener( 'click', () => {
		const paused = swiper.autoplay.running;

		if ( paused ) {
			swiper.autoplay.stop();
		} else {
			swiper.autoplay.start();
		}

		pauseButton.setAttribute( 'aria-pressed', String( paused ) );
		pauseButton.setAttribute(
			'aria-label',
			paused ? i18n.play : i18n.pause
		);
	} );
}

document
	.querySelectorAll( '.dosb-slider[data-dosb-slider]' )
	.forEach( startSlider );
