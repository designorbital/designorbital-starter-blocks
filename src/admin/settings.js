/**
 * WordPress dependencies
 */
import { useState } from '@wordpress/element';
import { Button, FormToggle, Notice } from '@wordpress/components';
import apiFetch from '@wordpress/api-fetch';
import { __ } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import BreakpointSettings, {
	BREAKPOINTS_TITLE,
	BREAKPOINTS_SEARCH_TEXT,
} from './breakpoint-settings';
import FilterBar, { sectionId } from './filter-bar';

const API = '/designorbital-starter-blocks/v1';

const DESIGN_LIBRARY_BLOCK = 'designorbital-starter-blocks/design-library';

const DESIGN_LIBRARY_TITLE = __(
	'Design Library',
	'designorbital-starter-blocks'
);
const TOOLBAR_TITLE = __( 'Toolbar button', 'designorbital-starter-blocks' );
const TOOLBAR_HELP = __(
	'Show the Design Library button in the top toolbar of the block editor.',
	'designorbital-starter-blocks'
);
const CACHE_TITLE = __( 'Library cache', 'designorbital-starter-blocks' );
const CACHE_HELP = __(
	'The library is cached for 7 days. Clear it to read the patterns and pages again now.',
	'designorbital-starter-blocks'
);

const SECTIONS = [
	{
		title: DESIGN_LIBRARY_TITLE,
		text: `${ DESIGN_LIBRARY_TITLE } ${ TOOLBAR_TITLE } ${ TOOLBAR_HELP } ${ CACHE_TITLE } ${ CACHE_HELP }`,
	},
	{ title: BREAKPOINTS_TITLE, text: BREAKPOINTS_SEARCH_TEXT },
];

export default function Settings( { blocks, settings, setSettings } ) {
	const [ search, setSearch ] = useState( '' );
	const query = search.trim().toLowerCase();

	// Non-matching sections are hidden, not removed, so unsaved widths survive.
	const visibleTitles = SECTIONS.filter( ( { text } ) =>
		text.toLowerCase().includes( query )
	).map( ( { title } ) => title );

	const showButton = settings.showToolbarButton;
	const setShowButton = ( value ) =>
		setSettings( ( prev ) => ( { ...prev, showToolbarButton: value } ) );

	// The button belongs to the block, so it goes away with it. The saved
	// choice is kept and applies again when the block is switched back on.
	const isBlockEnabled = blocks.some(
		( { name, enabled } ) => name === DESIGN_LIBRARY_BLOCK && enabled
	);

	const [ isClearing, setIsClearing ] = useState( false );
	const [ cacheCleared, setCacheCleared ] = useState( false );
	const [ error, setError ] = useState( null );

	const failure = ( requestError ) =>
		setError(
			requestError?.message ||
				__(
					'The change could not be saved.',
					'designorbital-starter-blocks'
				)
		);

	const toggleButton = async () => {
		const next = ! showButton;
		setError( null );
		setShowButton( next );

		try {
			await apiFetch( {
				path: `${ API }/settings`,
				method: 'POST',
				data: { showToolbarButton: next },
			} );
		} catch ( requestError ) {
			setShowButton( ! next );
			failure( requestError );
		}
	};

	const clearCache = async () => {
		setError( null );
		setCacheCleared( false );
		setIsClearing( true );

		try {
			await apiFetch( {
				path: `${ API }/library/clear-cache`,
				method: 'POST',
			} );
			setCacheCleared( true );
		} catch ( requestError ) {
			failure( requestError );
		}

		setIsClearing( false );
	};

	return (
		<>
			<header className="dosb-app__header">
				<h1>{ __( 'Settings', 'designorbital-starter-blocks' ) }</h1>
			</header>

			<FilterBar
				label={ __(
					'Search settings',
					'designorbital-starter-blocks'
				) }
				search={ search }
				onSearch={ setSearch }
				sections={ visibleTitles }
			/>

			{ error && (
				<Notice status="error" onRemove={ () => setError( null ) }>
					{ error }
				</Notice>
			) }

			{ visibleTitles.length === 0 && (
				<p className="dosb-empty">
					{ __(
						'No settings found.',
						'designorbital-starter-blocks'
					) }
				</p>
			) }

			<section
				id={ sectionId( DESIGN_LIBRARY_TITLE ) }
				className="dosb-settings"
				hidden={ ! visibleTitles.includes( DESIGN_LIBRARY_TITLE ) }
			>
				<h2>{ DESIGN_LIBRARY_TITLE }</h2>

				<div className="dosb-setting">
					<div>
						<h3 id="dosb-toolbar-button-label">
							{ TOOLBAR_TITLE }
						</h3>
						<p>{ TOOLBAR_HELP }</p>
						{ ! isBlockEnabled && (
							<p>
								{ __(
									'Unavailable while the Design Library block is switched off on the Blocks screen.',
									'designorbital-starter-blocks'
								) }
							</p>
						) }
					</div>
					<FormToggle
						checked={ showButton && isBlockEnabled }
						disabled={ ! isBlockEnabled }
						aria-labelledby="dosb-toolbar-button-label"
						onChange={ toggleButton }
					/>
				</div>

				<div className="dosb-setting">
					<div>
						<h3>{ CACHE_TITLE }</h3>
						<p>{ CACHE_HELP }</p>
					</div>
					<div className="dosb-setting__action">
						<span role="status" className="dosb-setting__status">
							{ cacheCleared &&
								__(
									'Cache cleared',
									'designorbital-starter-blocks'
								) }
						</span>
						<Button
							variant="secondary"
							isBusy={ isClearing }
							disabled={ isClearing }
							accessibleWhenDisabled
							onClick={ clearCache }
						>
							{ __(
								'Clear cache',
								'designorbital-starter-blocks'
							) }
						</Button>
					</div>
				</div>
			</section>

			<BreakpointSettings
				settings={ settings }
				setSettings={ setSettings }
				isHidden={ ! visibleTitles.includes( BREAKPOINTS_TITLE ) }
			/>
		</>
	);
}
