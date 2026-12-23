/**
 * WordPress dependencies
 */
import { registerBlockType } from '@wordpress/blocks';
import { registerPlugin } from '@wordpress/plugins';

/**
 * Internal dependencies
 */
import metadata from './block.json';
import Edit from './edit';
import ToolbarButton from './toolbar-button';
import { designLibraryIcon } from './icons';
import './editor.scss';

registerBlockType( metadata.name, {
	icon: designLibraryIcon,
	edit: Edit,
	save: () => null,
} );

if ( window.dosbEditor?.showToolbarButton !== false ) {
	registerPlugin( 'dosb-design-library', { render: ToolbarButton } );
}
