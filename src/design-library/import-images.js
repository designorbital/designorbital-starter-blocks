/**
 * WordPress dependencies
 */
import apiFetch from '@wordpress/api-fetch';
import { parse } from '@wordpress/blocks';

const IMAGE_URL =
	/https?:\/\/[^\s"'\\>)]+\.(?:jpe?g|png|gif|webp|avif)(?:[?#][^\s"'\\>)]*)?/gi;

// How many images are copied at the same time.
const CONCURRENCY = 4;

/**
 * Finds the library images used in a block markup string.
 *
 * Block comment attributes may escape "/" as "\/", so that is normalised
 * before searching.
 *
 * @param {string}   content Block markup.
 * @param {string[]} sources Allowed URL prefixes.
 * @return {string[]} Image URLs.
 */
function findLibraryImages( content, sources ) {
	const matches = content.replace( /\\\//g, '/' ).match( IMAGE_URL ) || [];

	return matches.filter( ( url ) =>
		sources.some( ( source ) => url.startsWith( source ) )
	);
}

/**
 * Copies images to the Media Library, a few at a time.
 *
 * @param {string[]}                   urls       Image URLs.
 * @param {(finished: number) => void} onProgress Receives the number of finished images.
 * @return {Promise<Map>} Source URL → { id, url }, for images that succeeded.
 */
async function copyImages( urls, onProgress ) {
	const copied = new Map();
	const queue = [ ...urls ];
	let finished = 0;

	const worker = async () => {
		while ( queue.length ) {
			const url = queue.shift();
			try {
				copied.set(
					url,
					await apiFetch( {
						path: '/designorbital-starter-blocks/v1/import-image',
						method: 'POST',
						data: { url },
					} )
				);
			} catch {
				// The design keeps the original URL for this image.
			}
			onProgress( ++finished );
		}
	};

	await Promise.all( Array.from( { length: CONCURRENCY }, worker ) );

	return copied;
}

/**
 * Replaces source URLs in markup, in both plain and "\/"-escaped form.
 *
 * @param {string} content Block markup.
 * @param {Map}    copied  Source URL → { id, url }.
 * @return {string} Updated markup.
 */
function replaceImageUrls( content, copied ) {
	let updated = content;

	copied.forEach( ( attachment, url ) => {
		updated = updated.split( url ).join( attachment.url );
		updated = updated
			.split( url.replace( /\//g, '\\/' ) )
			.join( attachment.url.replace( /\//g, '\\/' ) );
	} );

	return updated;
}

/**
 * Gives image attributes their attachment ID, so inserted images behave like
 * uploads. Covers `url`/`id` pairs at any depth (image, cover, background
 * image), the `mediaUrl`/`mediaId` pair of the media & text block, and any
 * other `<name>Url` whose `<name>Id` is already saved beside it: the ID the
 * design was saved with names an image of another site.
 *
 * @param {unknown} value Attribute value.
 * @param {Map}     ids   New URL → attachment ID.
 */
function assignAttachmentIds( value, ids ) {
	if ( Array.isArray( value ) ) {
		value.forEach( ( item ) => assignAttachmentIds( item, ids ) );
		return;
	}

	// Skips class instances such as RichTextData.
	if ( ! value || Object.getPrototypeOf( value ) !== Object.prototype ) {
		return;
	}

	if ( ids.has( value.url ) ) {
		value.id = ids.get( value.url );
	}
	if ( ids.has( value.mediaUrl ) ) {
		value.mediaId = ids.get( value.mediaUrl );
	}
	Object.keys( value ).forEach( ( key ) => {
		const idKey = key.endsWith( 'Url' ) && `${ key.slice( 0, -3 ) }Id`;

		if ( idKey && idKey in value && ids.has( value[ key ] ) ) {
			value[ idKey ] = ids.get( value[ key ] );
		}
	} );

	Object.values( value ).forEach( ( item ) =>
		assignAttachmentIds( item, ids )
	);
}

function linkAttachments( blocks, ids ) {
	blocks.forEach( ( block ) => {
		assignAttachmentIds( block.attributes, ids );
		linkAttachments( block.innerBlocks, ids );
	} );
}

/**
 * Turns library items into blocks, copying their images first.
 *
 * @param {Object[]}                   items      Library items, in insertion order.
 * @param {string[]}                   sources    Allowed image URL prefixes.
 * @param {(progress: Object) => void} onProgress Receives { done, total }.
 * @return {Promise<{blocks: Object[], failed: number}>} Blocks and failed count.
 */
export async function prepareBlocks( items, sources, onProgress ) {
	const urls = [
		...new Set(
			items.flatMap( ( item ) =>
				findLibraryImages( item.content, sources )
			)
		),
	];

	onProgress( { done: 0, total: urls.length } );

	const copied = await copyImages( urls, ( done ) =>
		onProgress( { done, total: urls.length } )
	);

	const ids = new Map(
		[ ...copied.values() ].map( ( { id, url } ) => [ url, id ] )
	);
	const blocks = items.flatMap( ( item ) =>
		parse( replaceImageUrls( item.content, copied ) )
	);

	linkAttachments( blocks, ids );

	return { blocks, failed: urls.length - copied.size };
}
