/**
 * WordPress dependencies
 */
import { useEffect, useMemo, useState } from '@wordpress/element';
import { Button, Modal, Notice, Spinner } from '@wordpress/components';
import { useDispatch } from '@wordpress/data';
import { store as noticesStore } from '@wordpress/notices';
import { __, _n, sprintf } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import LibraryCard from './library-card';
import { loadContent, loadLibrary } from './library-content';
import { CardBadge, TierFilter, filterByTier } from './tiers';
import { prepareBlocks } from './import-images';
import logo from './logo.webp';

/**
 * Add-ons
 */
import * as addon from '@dosb/addons/design-library/tiers';

const TYPES = {
	patterns: {
		label: __( 'Patterns', 'designorbital-starter-blocks' ),
		add: __( 'Add Patterns', 'designorbital-starter-blocks' ),
		empty: __( 'No patterns found.', 'designorbital-starter-blocks' ),
		count: ( n ) =>
			sprintf(
				/* translators: %d: number of patterns. */
				_n(
					'%d pattern selected',
					'%d patterns selected',
					n,
					'designorbital-starter-blocks'
				),
				n
			),
	},
	pages: {
		label: __( 'Pages', 'designorbital-starter-blocks' ),
		add: __( 'Add Page', 'designorbital-starter-blocks' ),
		empty: __( 'No pages found.', 'designorbital-starter-blocks' ),
		count: () => __( '1 page selected', 'designorbital-starter-blocks' ),
	},
};

export default function DesignLibraryModal( { onInsert, onClose } ) {
	const [ type, setType ] = useState( 'patterns' );
	const [ libraries, setLibraries ] = useState( {} );
	const [ loadError, setLoadError ] = useState( null );
	const [ attempt, setAttempt ] = useState( 0 );
	const [ categories, setCategories ] = useState( {
		patterns: 'all',
		pages: 'all',
	} );
	const [ tiers, setTiers ] = useState( {
		patterns: 'all',
		pages: 'all',
	} );
	const [ selection, setSelection ] = useState( {
		patterns: [],
		pages: [],
	} );
	const [ progress, setProgress ] = useState( null );
	const [ insertError, setInsertError ] = useState( null );

	const { createWarningNotice } = useDispatch( noticesStore );

	const library = libraries[ type ];
	// Add-ons can leave out items.
	const items = useMemo( () => {
		const all = library?.items ?? [];
		return addon.filterItems?.( all ) ?? all;
	}, [ library ] );
	const selected = selection[ type ];
	const category = categories[ type ];
	const tier = tiers[ type ];
	const isBusy = progress !== null;

	const tierItems = useMemo(
		() => filterByTier( items, tier ),
		[ items, tier ]
	);

	// A type gets a tab only when the library has items of it. Patterns are
	// loaded first; pages are checked quietly in the background.
	const visibleTypes = Object.keys( TYPES ).filter(
		( value ) =>
			value === 'patterns' || libraries[ value ]?.items?.length > 0
	);

	useEffect( () => {
		let isCurrent = true;

		loadLibrary( 'pages' )
			.then( ( data ) => {
				if ( isCurrent ) {
					setLibraries( ( prev ) =>
						prev.pages ? prev : { ...prev, pages: data }
					);
				}
			} )
			// Without pages the tab stays hidden, so a failure needs no message here.
			.catch( () => {} );

		return () => {
			isCurrent = false;
		};
	}, [] );

	useEffect( () => {
		if ( libraries[ type ] ) {
			return;
		}

		let isCurrent = true;
		setLoadError( null );

		loadLibrary( type )
			.then( ( data ) => {
				if ( isCurrent ) {
					setLibraries( ( prev ) => ( { ...prev, [ type ]: data } ) );
				}
			} )
			.catch( ( error ) => {
				if ( isCurrent ) {
					setLoadError(
						error?.message ||
							__(
								'The library could not be loaded.',
								'designorbital-starter-blocks'
							)
					);
				}
			} );

		return () => {
			isCurrent = false;
		};
	}, [ type, attempt, libraries ] );

	const categoryCounts = useMemo( () => {
		const counts = new Map();
		tierItems.forEach( ( item ) =>
			item.categories.forEach( ( name ) =>
				counts.set( name, ( counts.get( name ) ?? 0 ) + 1 )
			)
		);
		// Alphabetical, whatever order the library file lists the items in.
		return [ ...counts ].sort( ( [ a ], [ b ] ) => a.localeCompare( b ) );
	}, [ tierItems ] );

	const visibleItems =
		category === 'all'
			? tierItems
			: tierItems.filter( ( item ) =>
					item.categories.includes( category )
				);

	const toggle = ( slug ) => {
		setInsertError( null );
		setSelection( ( prev ) => {
			const current = prev[ type ];
			let next;
			if ( current.includes( slug ) ) {
				next = current.filter( ( value ) => value !== slug );
			} else if ( type === 'pages' ) {
				next = [ slug ];
			} else {
				next = [ ...current, slug ];
			}
			return { ...prev, [ type ]: next };
		} );
	};

	const handleAdd = async () => {
		setInsertError( null );
		setProgress( { done: 0, total: 0 } );

		try {
			const chosen = await Promise.all(
				selected.map( async ( slug ) => ( {
					slug,
					content: await loadContent( type, slug ),
				} ) )
			);

			const { blocks, failed } = await prepareBlocks(
				chosen,
				library.imageSources,
				setProgress
			);

			onInsert( blocks );

			if ( failed ) {
				createWarningNotice(
					sprintf(
						/* translators: %d: number of images. */
						_n(
							'%d image could not be copied to the Media Library.',
							'%d images could not be copied to the Media Library.',
							failed,
							'designorbital-starter-blocks'
						),
						failed
					),
					{ type: 'snackbar' }
				);
			}

			onClose();
		} catch ( error ) {
			setProgress( null );
			setInsertError(
				error?.message ||
					__(
						'The design could not be inserted.',
						'designorbital-starter-blocks'
					)
			);
		}
	};

	let addLabel = TYPES[ type ].add;
	if ( isBusy ) {
		addLabel =
			progress.total > progress.done
				? sprintf(
						/* translators: 1: images copied so far, 2: total images. */
						__(
							'Copying images %1$d of %2$d…',
							'designorbital-starter-blocks'
						),
						progress.done,
						progress.total
					)
				: __( 'Inserting…', 'designorbital-starter-blocks' );
	}

	const renderCategory = ( value, label, count ) => (
		<li key={ value }>
			<button
				type="button"
				className="dosb-library__category"
				aria-pressed={ category === value }
				onClick={ () =>
					setCategories( ( prev ) => ( {
						...prev,
						[ type ]: value,
					} ) )
				}
			>
				<span>{ label }</span>
				<span className="dosb-library__category-count">{ count }</span>
			</button>
		</li>
	);

	return (
		<Modal
			title={ __( 'Design Library', 'designorbital-starter-blocks' ) }
			icon={ <img className="dosb-library__logo" src={ logo } alt="" /> }
			className="dosb-ui dosb-library"
			size="fill"
			onRequestClose={ () => ! isBusy && onClose() }
			shouldCloseOnClickOutside={ false }
			headerActions={
				visibleTypes.length > 1 && (
					<div
						className="dosb-library__tabs"
						role="group"
						aria-label={ __(
							'Library type',
							'designorbital-starter-blocks'
						) }
					>
						{ visibleTypes.map( ( value ) => (
							<button
								key={ value }
								type="button"
								className="dosb-library__tab"
								aria-pressed={ type === value }
								disabled={ isBusy }
								onClick={ () => setType( value ) }
							>
								{ TYPES[ value ].label }
							</button>
						) ) }
					</div>
				)
			}
		>
			<div className="dosb-library__body">
				<nav
					className="dosb-library__sidebar"
					aria-label={ __(
						'Filters',
						'designorbital-starter-blocks'
					) }
				>
					<TierFilter
						items={ items }
						value={ tier }
						onChange={ ( value ) =>
							setTiers( ( prev ) => ( {
								...prev,
								[ type ]: value,
							} ) )
						}
					/>
					<ul>
						{ renderCategory(
							'all',
							__( 'All', 'designorbital-starter-blocks' ),
							tierItems.length
						) }
						{ categoryCounts.map( ( [ name, count ] ) =>
							renderCategory( name, name, count )
						) }
					</ul>
				</nav>

				<div className="dosb-library__main">
					{ loadError && (
						<Notice
							status="error"
							isDismissible={ false }
							actions={ [
								{
									label: __(
										'Try again',
										'designorbital-starter-blocks'
									),
									onClick: () => setAttempt( ( n ) => n + 1 ),
								},
							] }
						>
							{ loadError }
						</Notice>
					) }
					{ ! loadError && ! library && (
						<div className="dosb-library__state">
							<Spinner />
						</div>
					) }
					{ library && visibleItems.length === 0 && (
						<p className="dosb-library__state">
							{ TYPES[ type ].empty }
						</p>
					) }
					{ library && visibleItems.length > 0 && (
						<div
							className={ `dosb-library__grid is-${ type }` }
							key={ type }
						>
							{ visibleItems.map( ( item ) => (
								<LibraryCard
									key={ item.slug }
									type={ type }
									item={ item }
									badge={ <CardBadge item={ item } /> }
									upgradeUrl={ library.upgradeUrl }
									selectionIndex={
										type === 'patterns'
											? selected.indexOf( item.slug ) + 1
											: 0
									}
									isSelected={ selected.includes(
										item.slug
									) }
									onToggle={ () => toggle( item.slug ) }
								/>
							) ) }
						</div>
					) }
				</div>

				<div className="dosb-library__footer">
					<div className="dosb-library__status" aria-live="polite">
						{ insertError && (
							<span className="dosb-library__error">
								{ insertError }
							</span>
						) }
						{ ! insertError &&
							selected.length > 0 &&
							TYPES[ type ].count( selected.length ) }
					</div>
					{ selected.length > 0 && ! isBusy && (
						<Button
							variant="tertiary"
							onClick={ () =>
								setSelection( ( prev ) => ( {
									...prev,
									[ type ]: [],
								} ) )
							}
						>
							{ __( 'Clear', 'designorbital-starter-blocks' ) }
						</Button>
					) }
					<Button
						variant="primary"
						isBusy={ isBusy }
						disabled={ selected.length === 0 || isBusy }
						accessibleWhenDisabled
						onClick={ handleAdd }
					>
						{ addLabel }
					</Button>
				</div>
			</div>
		</Modal>
	);
}
