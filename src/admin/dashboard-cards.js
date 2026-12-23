/**
 * WordPress dependencies
 */
import { ExternalLink } from '@wordpress/components';
import {
	Icon,
	lifesaver,
	page,
	seen,
	starEmpty as star,
} from '@wordpress/icons';
import { __ } from '@wordpress/i18n';

/**
 * The help cards beside the Dashboard's main cards. The URLs come from
 * dosb_get_dashboard_links(); a card without one is left out.
 */
export default function DashboardCards() {
	const links = window.dosbAdmin.dashboardLinks ?? {};

	const cards = [
		{
			href: links.docs,
			icon: page,
			title: __( 'Documentation', 'designorbital-starter-blocks' ),
			text: __(
				'Step-by-step guides for every block, extension and the Design Library.',
				'designorbital-starter-blocks'
			),
			link: __( 'Read the docs', 'designorbital-starter-blocks' ),
		},
		{
			href: links.examples,
			icon: seen,
			title: __( 'Live Examples', 'designorbital-starter-blocks' ),
			text: __(
				'See every block and extension at work before you use it.',
				'designorbital-starter-blocks'
			),
			link: __( 'View all blocks', 'designorbital-starter-blocks' ),
		},
		{
			href: links.contact,
			icon: lifesaver,
			title: __( 'Need Help?', 'designorbital-starter-blocks' ),
			text: __(
				'Stuck or have a question? Send us a message and we’ll help.',
				'designorbital-starter-blocks'
			),
			link: __( 'Contact us', 'designorbital-starter-blocks' ),
		},
		{
			href: links.review,
			icon: star,
			title: __( 'Enjoying the Plugin?', 'designorbital-starter-blocks' ),
			text: __(
				'An honest review helps other people find it and helps us improve it.',
				'designorbital-starter-blocks'
			),
			link: __( 'Write a review', 'designorbital-starter-blocks' ),
		},
	].filter( ( { href } ) => href );

	return (
		<div className="dosb-help-cards">
			{ cards.map( ( card ) => (
				<section key={ card.href } className="dosb-help-card">
					<h2>
						<Icon icon={ card.icon } size={ 24 } />
						{ card.title }
					</h2>
					<p>{ card.text }</p>
					<ExternalLink href={ card.href }>
						{ card.link }
					</ExternalLink>
				</section>
			) ) }
		</div>
	);
}
