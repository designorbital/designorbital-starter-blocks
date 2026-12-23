/**
 * WordPress dependencies
 */
import { Path, SVG } from '@wordpress/components';

export const progressBar = (
	<SVG xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
		<Path
			d="M56 96h144a32 32 0 0 1 0 64H56a32 32 0 0 1 0-64Z"
			fill="none"
			stroke="currentColor"
			strokeWidth="12"
		/>
		<Path d="M56 96h96v64H56a32 32 0 0 1 0-64Z" fill="currentColor" />
	</SVG>
);
