/**
 * WordPress dependencies
 */
import { Button } from '@wordpress/components';
import { Icon, lock } from '@wordpress/icons';
import { __, sprintf } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import CardLinks from './card-links';

/**
 * Card of a Pro-only block or extension that is not installed.
 *
 * @param {Object} props             Props.
 * @param {string} props.title       Item title.
 * @param {string} props.description Item description.
 * @param {Object} [props.links]     Page URLs keyed by `preview` and `docs`.
 */
export default function ProCard( { title, description, links } ) {
	return (
		<article className="dosb-block is-locked">
			<div className="dosb-block__head">
				<h3>{ title }</h3>
				<CardLinks title={ title } links={ links } />
				<span className="dosb-block__pro">
					<Icon icon={ lock } size={ 14 } />
					{ __( 'Pro', 'designorbital-starter-blocks' ) }
				</span>
			</div>
			<p>{ description }</p>
			<div className="dosb-block__highlight is-upgrade">
				<Button
					className="dosb-block__upgrade"
					variant="primary"
					size="compact"
					href={ window.dosbAdmin.upgradeUrl }
					target="_blank"
					rel="noopener noreferrer"
					aria-label={ sprintf(
						/* translators: %s: block or extension title. */
						__(
							'Upgrade to Pro to get %s (opens in a new tab)',
							'designorbital-starter-blocks'
						),
						title
					) }
				>
					{ __( 'Upgrade to Pro', 'designorbital-starter-blocks' ) }
				</Button>
			</div>
		</article>
	);
}
