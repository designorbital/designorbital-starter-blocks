/**
 * WordPress dependencies
 */
import { InnerBlocks } from '@wordpress/block-editor';

/**
 * Saves only the inner blocks: the design of one day. render.php repeats it.
 *
 * @return {Element} Inner blocks.
 */
export default function save() {
	return <InnerBlocks.Content />;
}
