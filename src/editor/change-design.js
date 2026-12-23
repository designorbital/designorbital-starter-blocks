/**
 * The "Change design" toolbar button of the plugin's simpler blocks: one
 * window with the block's ready designs (includes/designs.php). A design
 * changes only the look; the user's words, numbers, dates, images and inner
 * blocks stay.
 *
 * Opening Hours and Price Switcher have a button of their own, because their
 * designs bring other inner blocks.
 */

/**
 * WordPress dependencies
 */
import { BlockControls } from '@wordpress/block-editor';
import { getBlockType } from '@wordpress/blocks';
import { ToolbarButton } from '@wordpress/components';
import { createHigherOrderComponent } from '@wordpress/compose';
import { useState } from '@wordpress/element';
import { addFilter } from '@wordpress/hooks';
import { __ } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import { DesignModal, usePatterns } from '../shared/design-picker';
import { applyDesign } from './apply-design';

/**
 * Add-ons
 */
import * as addon from '@dosb/addons/editor/designs';

// The attributes that are the user's own content, per block. `settings` lists
// the ones inside a block's `settings` object.
const BASE = {
	'designorbital-starter-blocks/back-to-top': {
		attributes: [
			'backToTopPlacement',
			'backToTopPosition',
			'backToTopOffsetX',
			'backToTopOffsetY',
			'backToTopShowAfter',
			'backToTopText',
			'backToTopLabel',
		],
	},
	'designorbital-starter-blocks/countdown': {
		attributes: [
			'endDate',
			'showDays',
			'showHours',
			'showMinutes',
			'showSeconds',
			'labels',
			'expiry',
			'expiredMessage',
		],
	},
	'designorbital-starter-blocks/image-comparison': {
		attributes: [
			'beforeId',
			'beforeUrl',
			'beforeAlt',
			'afterId',
			'afterUrl',
			'afterAlt',
			'sizeSlug',
			'position',
			'beforeLabel',
			'afterLabel',
		],
	},
	'designorbital-starter-blocks/number-counter': {
		attributes: [
			'startNumber',
			'endNumber',
			'decimals',
			'separator',
			'prefix',
			'suffix',
			'duration',
			'repeat',
			'tagName',
		],
	},
	'designorbital-starter-blocks/open-status': {
		attributes: [
			'openLabel',
			'closedLabel',
			'showDetail',
			'hoursSource',
			'ownHours',
		],
	},
	'designorbital-starter-blocks/progress-bar': {
		attributes: [
			'progressBarTitle',
			'progressBarTitleTag',
			'progressBarValue',
			'progressBarMax',
			'progressBarSuffix',
			'progressBarAnimate',
			'progressBarDuration',
		],
	},
	'designorbital-starter-blocks/rotating-badge': {
		attributes: [
			'text',
			'separator',
			'repeat',
			'spin',
			'speed',
			'direction',
			'pauseOnHover',
			'url',
			'linkTarget',
			'rel',
		],
	},
	'designorbital-starter-blocks/slider': {
		attributes: [],
		settings: [
			'effect',
			'speed',
			'end',
			'touch',
			'autoHeight',
			'fillHeight',
			'autoplay',
			'delay',
			'pauseOnHover',
			'pauseButton',
		],
	},
};

const KEEP = addon.extendKeep?.( BASE ) ?? BASE;

function ChangeDesign( { name, clientId, attributes, setAttributes } ) {
	const [ isOpen, setOpen ] = useState( false );
	const patterns = usePatterns( name, clientId );

	if ( ! patterns.length ) {
		return null;
	}

	return (
		<>
			<BlockControls group="other">
				<ToolbarButton onClick={ () => setOpen( true ) }>
					{ __( 'Change design', 'designorbital-starter-blocks' ) }
				</ToolbarButton>
			</BlockControls>
			{ isOpen && (
				<DesignModal
					name={ name }
					clientId={ clientId }
					onChoose={ ( [ design ] ) => {
						setAttributes(
							applyDesign( {
								names: Object.keys(
									getBlockType( name ).attributes
								),
								current: attributes,
								design: design.attributes,
								keep: KEEP[ name ],
							} )
						);
						setOpen( false );
					} }
					onClose={ () => setOpen( false ) }
				/>
			) }
		</>
	);
}

const withChangeDesign = createHigherOrderComponent(
	( BlockEdit ) => ( props ) => (
		<>
			<BlockEdit { ...props } />
			{ props.isSelected && KEEP[ props.name ] && (
				<ChangeDesign { ...props } />
			) }
		</>
	),
	'withDosbChangeDesign'
);

addFilter(
	'editor.BlockEdit',
	'designorbital-starter-blocks/change-design',
	withChangeDesign
);
