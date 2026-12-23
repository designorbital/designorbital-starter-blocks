/**
 * The Dashboard screen: the first step, what the plugin offers, and help.
 */

/**
 * WordPress dependencies
 */
import { Button, VisuallyHidden } from '@wordpress/components';
import { __, sprintf } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import DashboardCards from './dashboard-cards';
import Overview from './overview';
import ProCard from './pro-card';

/**
 * The Dashboard screen.
 *
 * @param {Object}   props            Props.
 * @param {Object[]} props.blocks     Block cards.
 * @param {Object[]} props.extensions Extension cards.
 * @return {Element} Screen.
 */
export default function Dashboard( { blocks, extensions } ) {
	const { upgradeLink, upgradeCards, version } = window.dosbAdmin;

	return (
		<>
			<header className="dosb-app__header">
				<h1>{ __( 'Dashboard', 'designorbital-starter-blocks' ) }</h1>
			</header>
			<div className="dosb-dashboard">
				<div className="dosb-dashboard__main">
					<section className="dosb-panel">
						<h2>
							{ __(
								'Welcome to DesignOrbital Blocks',
								'designorbital-starter-blocks'
							) }
						</h2>
						<p>
							{ __(
								'Build pages with ready-made patterns, extra blocks and new options for the blocks you already use. New here? Start with the first steps.',
								'designorbital-starter-blocks'
							) }
						</p>
						<div className="dosb-panel__actions">
							<Button
								__next40pxDefaultSize
								variant="primary"
								href="#/get-started"
							>
								{ __(
									'Get started',
									'designorbital-starter-blocks'
								) }
							</Button>
							{ upgradeLink && (
								<Button
									__next40pxDefaultSize
									variant="secondary"
									href={ upgradeLink }
									target="_blank"
									rel="noopener noreferrer"
								>
									{ __(
										'Upgrade to Pro',
										'designorbital-starter-blocks'
									) }
									<VisuallyHidden>
										{ __(
											'(opens in a new tab)',
											'designorbital-starter-blocks'
										) }
									</VisuallyHidden>
								</Button>
							) }
							<span className="dosb-panel__meta">
								{ sprintf(
									/* translators: %s: plugin version number. */
									__(
										'Version %s',
										'designorbital-starter-blocks'
									),
									version
								) }
							</span>
						</div>
					</section>
					<Overview blocks={ blocks } extensions={ extensions } />
					{ upgradeLink && upgradeCards.length > 0 && (
						<section className="dosb-upgrade">
							<h2>
								{ __(
									'More with Starter Blocks Pro',
									'designorbital-starter-blocks'
								) }
							</h2>
							<p>
								{ __(
									'Your pages and settings stay when you move to Pro.',
									'designorbital-starter-blocks'
								) }
							</p>
							<div className="dosb-dashboard__cards">
								{ upgradeCards.map( ( card ) => (
									<ProCard key={ card.title } { ...card } />
								) ) }
							</div>
						</section>
					) }
				</div>
				<DashboardCards />
			</div>
		</>
	);
}
