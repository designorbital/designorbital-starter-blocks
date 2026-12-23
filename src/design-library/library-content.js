/**
 * WordPress dependencies
 */
import apiFetch from '@wordpress/api-fetch';

// Items requested together, so a page of cards is a few short requests.
const BATCH_SIZE = 20;

// Keeps the requests of cards that appear together in one batch.
const BATCH_DELAY = 30;

const contents = new Map();
const queues = { patterns: [], pages: [] };
let timer = null;

/**
 * Requests one batch of items and settles their promises.
 *
 * @param {string}   type  Either `patterns` or `pages`.
 * @param {Object[]} batch Queue entries: { slug, resolve, reject, key }.
 */
function requestBatch( type, batch ) {
	const fail = ( entry, error ) => {
		// Forgotten, so the next attempt asks the server again.
		contents.delete( entry.key );
		entry.reject( error );
	};

	const slugs = batch
		.map( ( { slug } ) => `slugs[]=${ encodeURIComponent( slug ) }` )
		.join( '&' );

	apiFetch( {
		path: `/designorbital-starter-blocks/v1/library/content?type=${ type }&${ slugs }`,
	} )
		.then( ( data ) =>
			batch.forEach( ( entry ) => {
				if ( data[ entry.slug ] ) {
					entry.resolve( data[ entry.slug ] );
				} else {
					fail( entry, new Error( entry.slug ) );
				}
			} )
		)
		.catch( ( error ) =>
			batch.forEach( ( entry ) => fail( entry, error ) )
		);
}

function flush() {
	timer = null;

	Object.entries( queues ).forEach( ( [ type, queue ] ) => {
		while ( queue.length ) {
			requestBatch( type, queue.splice( 0, BATCH_SIZE ) );
		}
	} );
}

/**
 * Returns the block markup of a library item, loading it once per editor visit.
 *
 * @param {string} type Either `patterns` or `pages`.
 * @param {string} slug Item slug.
 * @return {Promise<string>} Block markup.
 */
export function loadContent( type, slug ) {
	const key = `${ type }:${ slug }`;

	if ( ! contents.has( key ) ) {
		contents.set(
			key,
			new Promise( ( resolve, reject ) => {
				queues[ type ].push( { slug, resolve, reject, key } );
				timer = timer ?? setTimeout( flush, BATCH_DELAY );
			} )
		);
	}

	return contents.get( key );
}

const lists = new Map();

/**
 * Returns one type of library list, loading it once per editor visit. It can
 * start early (the toolbar button asks for it on hover), so the popup opens
 * with the list often already there.
 *
 * @param {string} type Either `patterns` or `pages`.
 * @return {Promise<Object>} The list: items, image sources, upgrade URL.
 */
export function loadLibrary( type ) {
	if ( ! lists.has( type ) ) {
		lists.set(
			type,
			apiFetch( {
				path: `/designorbital-starter-blocks/v1/library?type=${ type }`,
			} ).catch( ( error ) => {
				// Forgotten, so "Try again" asks the server again.
				lists.delete( type );
				throw error;
			} )
		);
	}

	return lists.get( type );
}

// Live previews are drawn one at a time: each is a small editor in an iframe,
// and starting many together froze the popup until all of them were ready.
const turns = [];
let isDrawing = false;

function nextTurn() {
	if ( isDrawing || ! turns.length ) {
		return;
	}

	isDrawing = true;
	turns.shift().start();
}

/**
 * Waits for this card's turn to draw its preview.
 *
 * @param {(done: () => void) => void} start Called on the card's turn; it
 *                                           calls `done` once its preview is drawn.
 * @return {() => void} Cancels the wait, or ends the turn if it has started.
 */
export function requestPreviewTurn( start ) {
	let state = 'waiting';
	const done = () => {
		if ( state === 'drawing' ) {
			state = 'done';
			isDrawing = false;
			nextTurn();
		}
	};
	const turn = {
		start: () => {
			state = 'drawing';
			start( done );
		},
	};

	turns.push( turn );
	nextTurn();

	return () => {
		if ( state === 'waiting' ) {
			turns.splice( turns.indexOf( turn ), 1 );
			state = 'done';
		} else {
			done();
		}
	};
}
