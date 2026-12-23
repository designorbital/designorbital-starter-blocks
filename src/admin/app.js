/**
 * WordPress dependencies
 */
import { useEffect, useState } from '@wordpress/element';
import { Button, VisuallyHidden } from '@wordpress/components';
import {
	blockDefault,
	chevronLeft,
	chevronRight,
	help,
	home,
	Icon,
	plugins,
	settings as settingsIcon,
	starFilled,
} from '@wordpress/icons';
import { __ } from '@wordpress/i18n';
import clsx from 'clsx';

/**
 * Internal dependencies
 */
import Dashboard from './dashboard';
import GetStarted from './get-started';
import Blocks from './blocks';
import Extensions from './extensions';
import Settings from './settings';

/**
 * Add-ons
 */
import * as addon from '@dosb/addons/admin/brand';

// Sidebar groups. A group without a heading sits at the top.
const NAV = [
	{
		items: [
			{
				id: 'dashboard',
				label: __( 'Dashboard', 'designorbital-starter-blocks' ),
				icon: home,
				Component: Dashboard,
			},
			{
				id: 'get-started',
				label: __( 'Get started', 'designorbital-starter-blocks' ),
				icon: help,
				Component: GetStarted,
			},
		],
	},
	{
		heading: __( 'Build', 'designorbital-starter-blocks' ),
		items: [
			{
				id: 'blocks',
				label: __( 'Blocks', 'designorbital-starter-blocks' ),
				icon: blockDefault,
				Component: Blocks,
			},
			{
				id: 'extensions',
				label: __( 'Extensions', 'designorbital-starter-blocks' ),
				icon: plugins,
				Component: Extensions,
			},
		],
	},
	{
		heading: __( 'Manage', 'designorbital-starter-blocks' ),
		items: [
			{
				id: 'settings',
				label: __( 'Settings', 'designorbital-starter-blocks' ),
				icon: settingsIcon,
				Component: Settings,
			},
		],
	},
];

// Lite only: Pro passes an empty URL.
const UPGRADE_LINK = window.dosbAdmin.upgradeLink;

const SCREENS = NAV.flatMap( ( group ) => group.items );

const COLLAPSED_KEY = 'dosb-admin-sidebar-collapsed';

const screenFromHash = () =>
	SCREENS.find( ( screen ) => `#/${ screen.id }` === window.location.hash ) ??
	SCREENS[ 0 ];

const readCollapsed = () => {
	try {
		return window.localStorage.getItem( COLLAPSED_KEY ) === '1';
	} catch {
		return false;
	}
};

const writeCollapsed = ( value ) => {
	try {
		window.localStorage.setItem( COLLAPSED_KEY, value ? '1' : '0' );
	} catch {
		// The sidebar simply starts expanded next time.
	}
};

export default function App() {
	const [ screen, setScreen ] = useState( screenFromHash );
	const [ isCollapsed, setIsCollapsed ] = useState( readCollapsed );

	useEffect( () => {
		const onHashChange = () => setScreen( screenFromHash() );
		window.addEventListener( 'hashchange', onHashChange );
		return () => window.removeEventListener( 'hashchange', onHashChange );
	}, [] );

	const toggleCollapsed = () => {
		writeCollapsed( ! isCollapsed );
		setIsCollapsed( ! isCollapsed );
	};

	const { Component } = screen;

	// Held here so a change survives moving between screens.
	const [ blocks, setBlocks ] = useState( window.dosbAdmin.blocks );
	const [ extensions, setExtensions ] = useState(
		window.dosbAdmin.extensions
	);
	const [ settings, setSettings ] = useState( window.dosbAdmin.settings );

	return (
		<div
			className={ clsx( 'dosb-ui dosb-app', {
				'is-collapsed': isCollapsed,
			} ) }
		>
			<aside className="dosb-app__sidebar">
				<div className="dosb-app__brand">
					<span className="dosb-app__brand-name">
						{ __(
							'DesignOrbital Blocks',
							'designorbital-starter-blocks'
						) }
					</span>
					{ addon.BrandBadge && <addon.BrandBadge /> }
				</div>
				<nav
					aria-label={ __(
						'DesignOrbital Blocks',
						'designorbital-starter-blocks'
					) }
				>
					{ NAV.map( ( { heading, items } ) => (
						<div
							className="dosb-app__nav-group"
							key={ items[ 0 ].id }
						>
							{ heading && (
								<h2 className="dosb-app__nav-heading">
									{ heading }
								</h2>
							) }
							{ items.map( ( { id, label, icon } ) => (
								<a
									key={ id }
									href={ `#/${ id }` }
									className="dosb-app__link"
									title={ isCollapsed ? label : undefined }
									aria-current={
										screen.id === id ? 'page' : undefined
									}
								>
									<Icon icon={ icon } />
									<span className="dosb-app__link-label">
										{ label }
									</span>
								</a>
							) ) }
							{ ! heading && UPGRADE_LINK && (
								<a
									href={ UPGRADE_LINK }
									className="dosb-app__link is-upgrade"
									target="_blank"
									rel="noopener noreferrer"
									title={
										isCollapsed
											? __(
													'Upgrade to Pro',
													'designorbital-starter-blocks'
												)
											: undefined
									}
								>
									<Icon icon={ starFilled } />
									<span className="dosb-app__link-label">
										{ __(
											'Upgrade to Pro',
											'designorbital-starter-blocks'
										) }
									</span>
									<VisuallyHidden>
										{ __(
											'(opens in a new tab)',
											'designorbital-starter-blocks'
										) }
									</VisuallyHidden>
								</a>
							) }
						</div>
					) ) }
				</nav>
				<Button
					className="dosb-app__collapse"
					icon={ isCollapsed ? chevronRight : chevronLeft }
					label={
						isCollapsed
							? __(
									'Expand sidebar',
									'designorbital-starter-blocks'
								)
							: __(
									'Collapse sidebar',
									'designorbital-starter-blocks'
								)
					}
					aria-expanded={ ! isCollapsed }
					onClick={ toggleCollapsed }
				/>
			</aside>
			<main className="dosb-app__content">
				<Component
					blocks={ blocks }
					setBlocks={ setBlocks }
					extensions={ extensions }
					setExtensions={ setExtensions }
					settings={ settings }
					setSettings={ setSettings }
				/>
			</main>
		</div>
	);
}
