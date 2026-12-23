/**
 * WordPress dependencies
 */
import { InnerBlocks } from '@wordpress/block-editor';

/**
 * Saves only the inner blocks; render.php prints the wrapper.
 *
 * @return {Element} Inner blocks.
 */
export default function save() {
	return <InnerBlocks.Content />;
}
