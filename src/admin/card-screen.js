/**
 * WordPress dependencies
 */
import { useMemo, useState } from '@wordpress/element';
import { FormToggle, Notice, ToggleControl } from '@wordpress/components';
import apiFetch from '@wordpress/api-fetch';
import { __, sprintf } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import CardLinks from './card-links';
import FilterBar, { sectionId } from './filter-bar';
import GroupIcon from './group-icon';
import ProCard from './pro-card';

const API = '/designorbital-starter-blocks/v1';

const saveFailed = ( requestError ) =>
	requestError?.message ||
	__( 'The change could not be saved.', 'designorbital-starter-blocks' );

/**
 * The Blocks and Extensions screens: a master switch, search, group shortcuts
 * and one card per item, grouped.
 *
 * @param {Object}                                          props             Props.
 * @param {string}                                          props.title       Screen heading.
 * @param {string}                                          props.allLabel    Master switch label.
 * @param {string}                                          props.searchLabel Search field label.
 * @param {string}                                          props.emptyText   Shown when nothing matches.
 * @param {string}                                          props.idKey       Field that identifies an item, also its REST parameter.
 * @param {string}                                          props.endpoint    REST route for the switches.
 * @param {Object[]}                                        props.items       Cards.
 * @param {(update: (items: Object[]) => Object[]) => void} props.setItems    Updates the cards.
 */
export default function CardScreen( {
	title,
	allLabel,
	searchLabel,
	emptyText,
	idKey,
	endpoint,
	items,
	setItems,
} ) {
	const [ search, setSearch ] = useState( '' );
	const [ error, setError ] = useState( null );
	const [ isSavingAll, setIsSavingAll ] = useState( false );

	// Locked cards have no switch, so they never count.
	const switchable = items.filter( ( { locked } ) => ! locked );
	const isAllOn =
		switchable.length > 0 && switchable.every( ( item ) => item.enabled );

	const setEnabled = ( id, enabled ) =>
		setItems( ( prev ) =>
			prev.map( ( item ) =>
				item[ idKey ] === id ? { ...item, enabled } : item
			)
		);

	const toggle = async ( id, enabled ) => {
		setError( null );
		setEnabled( id, enabled );

		try {
			await apiFetch( {
				path: `${ API }/${ endpoint }`,
				method: 'POST',
				data: { [ idKey ]: id, enabled },
			} );
		} catch ( requestError ) {
			setEnabled( id, ! enabled );
			setError( saveFailed( requestError ) );
		}
	};

	const toggleAll = async ( enabled ) => {
		const previous = items;

		setError( null );
		setIsSavingAll( true );
		setItems( ( prev ) =>
			prev.map( ( item ) =>
				item.locked ? item : { ...item, enabled }
			)
		);

		try {
			await apiFetch( {
				path: `${ API }/${ endpoint }/all`,
				method: 'POST',
				data: { enabled },
			} );
		} catch ( requestError ) {
			setItems( previous );
			setError( saveFailed( requestError ) );
		}

		setIsSavingAll( false );
	};

	const groups = useMemo( () => {
		const query = search.trim().toLowerCase();
		const grouped = new Map();

		items
			.filter( ( item ) =>
				`${ item.title } ${ item.description }`
					.toLowerCase()
					.includes( query )
			)
			.forEach( ( item ) => {
				grouped.set( item.group, [
					...( grouped.get( item.group ) ?? [] ),
					item,
				] );
			} );

		return [ ...grouped ];
	}, [ items, search ] );

	return (
		<div className="dosb-card-screen">
			<header className="dosb-app__header">
				<h1>{ title }</h1>
				<ToggleControl
					__nextHasNoMarginBottom
					label={ allLabel }
					checked={ isAllOn }
					disabled={ isSavingAll || switchable.length === 0 }
					onChange={ toggleAll }
				/>
			</header>

			<FilterBar
				label={ searchLabel }
				search={ search }
				onSearch={ setSearch }
				sections={ groups.map( ( [ group ] ) => group ) }
			/>

			{ error && (
				<Notice status="error" onRemove={ () => setError( null ) }>
					{ error }
				</Notice>
			) }

			{ groups.length === 0 && (
				<p className="dosb-empty">{ emptyText }</p>
			) }

			{ groups.map( ( [ group, groupItems ] ) => (
				<section
					key={ group }
					id={ sectionId( group ) }
					className="dosb-group"
				>
					<h2>
						<GroupIcon group={ group } />
						{ group }
					</h2>
					<div className="dosb-group__grid">
						{ groupItems.map( ( item ) =>
							item.locked ? (
								<ProCard
									key={ item[ idKey ] }
									title={ item.title }
									description={ item.description }
									links={ item.links }
								/>
							) : (
								<article
									key={ item[ idKey ] }
									className="dosb-block"
								>
									<div className="dosb-block__head">
										<h3>{ item.title }</h3>
										<CardLinks
											title={ item.title }
											links={ item.links }
										/>
										<FormToggle
											checked={ item.enabled }
											disabled={ isSavingAll }
											aria-label={ sprintf(
												/* translators: %s: block or extension title. */
												__(
													'Enable %s',
													'designorbital-starter-blocks'
												),
												item.title
											) }
											onChange={ () =>
												toggle(
													item[ idKey ],
													! item.enabled
												)
											}
										/>
									</div>
									<p>{ item.description }</p>
									{ item.upgrade && (
										<div className="dosb-block__highlight">
											<span className="dosb-block__pro">
												{ __(
													'Pro',
													'designorbital-starter-blocks'
												) }
											</span>
											<p>{ item.upgrade }</p>
										</div>
									) }
								</article>
							)
						) }
					</div>
				</section>
			) ) }
		</div>
	);
}
