/**
 * Adds the ABSPATH direct-access guard to every PHP file generated in a
 * build folder (blocks-manifest.php, *.asset.php).
 *
 * Usage: node bin/add-abspath-guard.js [build-dir]   (default: build)
 *
 * Safe to run repeatedly: files that already have the guard are skipped.
 */
/* eslint-disable no-console -- Node build script; output goes to the terminal. */
const fs = require( 'fs' );
const path = require( 'path' );

const BUILD_DIR = path.resolve( __dirname, '..', process.argv[ 2 ] || 'build' );
const GUARD =
	"if ( ! defined( 'ABSPATH' ) ) {\n\texit; // Exit if accessed directly.\n}\n";

function phpFiles( dir ) {
	return fs
		.readdirSync( dir, { withFileTypes: true } )
		.flatMap( ( entry ) => {
			const full = path.join( dir, entry.name );
			if ( entry.isDirectory() ) {
				return phpFiles( full );
			}
			return entry.name.endsWith( '.php' ) ? [ full ] : [];
		} );
}

let patched = 0;
for ( const file of phpFiles( BUILD_DIR ) ) {
	const source = fs.readFileSync( file, 'utf8' );
	if ( source.includes( "defined( 'ABSPATH' )" ) ) {
		continue;
	}
	if ( ! source.startsWith( '<?php' ) ) {
		console.warn( `Skipped (no opening <?php tag): ${ file }` );
		continue;
	}
	// Insert right after the opening tag; *.asset.php puts `return array(` on the same line.
	fs.writeFileSync(
		file,
		source.replace( /^<\?php\s*/, `<?php\n${ GUARD }` )
	);
	patched++;
}

console.log(
	`ABSPATH guard added to ${ patched } file(s) in ${ path.relative(
		process.cwd(),
		BUILD_DIR
	) }/.`
);
