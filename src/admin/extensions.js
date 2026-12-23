/**
 * WordPress dependencies
 */
import { __ } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import CardScreen from './card-screen';

export default function Extensions( { extensions, setExtensions } ) {
	return (
		<CardScreen
			title={ __( 'Extensions', 'designorbital-starter-blocks' ) }
			allLabel={ __( 'All extensions', 'designorbital-starter-blocks' ) }
			searchLabel={ __(
				'Search extensions',
				'designorbital-starter-blocks'
			) }
			emptyText={ __(
				'No extensions found.',
				'designorbital-starter-blocks'
			) }
			idKey="slug"
			endpoint="extensions"
			items={ extensions }
			setItems={ setExtensions }
		/>
	);
}
