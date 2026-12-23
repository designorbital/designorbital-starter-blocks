/**
 * WordPress dependencies
 */
import {
	blockDefault,
	brush,
	Icon,
	layout,
	loop,
	moveTo,
	navigation,
	post,
	postContent,
	store,
	tool,
} from '@wordpress/icons';

// Keyed by the icon names in dosb_get_card_group_icons().
const ICONS = {
	animation: moveTo,
	content: postContent,
	design: brush,
	layout,
	navigation,
	post,
	'query-loop': loop,
	tools: tool,
	woocommerce: store,
};

/**
 * The icon before a group heading on the Blocks and Extensions screens. A
 * group without its own icon gets the block icon.
 *
 * @param {Object} props       Props.
 * @param {string} props.group Group name, translated.
 */
export default function GroupIcon( { group } ) {
	const name = window.dosbAdmin.groupIcons?.[ group ];

	return <Icon icon={ ICONS[ name ] ?? blockDefault } size={ 24 } />;
}
