/**
 * The "Need Help?" panel at the end of the plugin's own blocks' settings:
 * the Live Preview and Documentation links of the block, as on its admin card.
 *
 * The links come from includes/editor.php; a block without links, or
 * any other block, is left untouched.
 */

/**
 * Internal dependencies
 */
import './help-panel.scss';

/**
 * WordPress dependencies
 */
import { getBlockType } from '@wordpress/blocks';
import { InspectorControls } from '@wordpress/block-editor';
import { ExternalLink, Flex, PanelBody } from '@wordpress/components';
import { createHigherOrderComponent } from '@wordpress/compose';
import { addFilter } from '@wordpress/hooks';
import { __, sprintf } from '@wordpress/i18n';

const LINKS = window.dosbEditor?.helpLinks ?? {};

function HelpPanel( { name } ) {
	const links = LINKS[ name ];
	const title = ( getBlockType( name )?.title ?? '' ).replace(
		' (DesignOrbital)',
		''
	);

	const items = [
		links.preview && {
			key: 'preview',
			href: links.preview,
			text: __( 'Live Preview', 'designorbital-starter-blocks' ),
			label: sprintf(
				/* translators: %s: block title. */
				__(
					'Live Preview of %s (opens in a new tab)',
					'designorbital-starter-blocks'
				),
				title
			),
		},
		links.docs && {
			key: 'docs',
			href: links.docs,
			text: __( 'Documentation', 'designorbital-starter-blocks' ),
			label: sprintf(
				/* translators: %s: block title. */
				__(
					'Documentation of %s (opens in a new tab)',
					'designorbital-starter-blocks'
				),
				title
			),
		},
	].filter( Boolean );

	return (
		<InspectorControls>
			<PanelBody
				className="dosb-help-panel"
				title={ __( 'Need Help?', 'designorbital-starter-blocks' ) }
			>
				<Flex justify="flex-start" gap={ 4 } wrap>
					{ items.map( ( item ) => (
						<ExternalLink
							key={ item.key }
							href={ item.href }
							aria-label={ item.label }
						>
							{ item.text }
						</ExternalLink>
					) ) }
				</Flex>
			</PanelBody>
		</InspectorControls>
	);
}

const withHelpPanel = createHigherOrderComponent(
	( BlockEdit ) => ( props ) => (
		<>
			<BlockEdit { ...props } />
			{ props.isSelected && LINKS[ props.name ] && (
				<HelpPanel name={ props.name } />
			) }
		</>
	),
	'withHelpPanel'
);

addFilter(
	'editor.BlockEdit',
	'designorbital-starter-blocks/help-panel',
	withHelpPanel
);
