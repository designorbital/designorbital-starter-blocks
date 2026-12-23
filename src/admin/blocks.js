/**
 * WordPress dependencies
 */
import { __ } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import CardScreen from './card-screen';

export default function Blocks( { blocks, setBlocks } ) {
	return (
		<CardScreen
			title={ __( 'Blocks', 'designorbital-starter-blocks' ) }
			allLabel={ __( 'All blocks', 'designorbital-starter-blocks' ) }
			searchLabel={ __(
				'Search blocks',
				'designorbital-starter-blocks'
			) }
			emptyText={ __(
				'No blocks found.',
				'designorbital-starter-blocks'
			) }
			idKey="name"
			endpoint="blocks"
			items={ blocks }
			setItems={ setBlocks }
		/>
	);
}
