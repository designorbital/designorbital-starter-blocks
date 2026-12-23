/**
 * WordPress dependencies
 */
import { createRoot } from '@wordpress/element';

/**
 * Internal dependencies
 */
import App from './app';
import './admin.scss';

const root = document.getElementById( 'dosb-admin' );

if ( root ) {
	createRoot( root ).render( <App /> );
}
