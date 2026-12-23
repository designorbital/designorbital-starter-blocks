/**
 * WordPress dependencies
 */
import { Button } from '@wordpress/components';
import { page, seen } from '@wordpress/icons';
import { __, sprintf } from '@wordpress/i18n';

/**
 * The page links at the top of a card, as small icons with a tooltip: Live
 * Preview and Documentation. Renders nothing when the card has no pages.
 *
 * @param {Object} props         Props.
 * @param {string} props.title   Item title, for screen readers.
 * @param {Object} [props.links] Page URLs keyed by `preview` and `docs`.
 */
export default function CardLinks( { title, links = {} } ) {
	const items = [
		links.preview && {
			key: 'preview',
			href: links.preview,
			icon: seen,
			text: __( 'Live Preview', 'designorbital-starter-blocks' ),
			label: sprintf(
				/* translators: %s: block or extension title. */
				__(
					'Live Preview of %s (opens in a new tab)',
					'designorbital-starter-blocks'
				),
				title
			),
		},
		links.docs && {
			key: 'docs',
			href: links.docs,
			icon: page,
			text: __( 'Documentation', 'designorbital-starter-blocks' ),
			label: sprintf(
				/* translators: %s: block or extension title. */
				__(
					'Documentation of %s (opens in a new tab)',
					'designorbital-starter-blocks'
				),
				title
			),
		},
	].filter( Boolean );

	if ( ! items.length ) {
		return null;
	}

	return (
		<ul className="dosb-block__links">
			{ items.map( ( item ) => (
				<li key={ item.key }>
					<Button
						size="small"
						icon={ item.icon }
						iconSize={ 20 }
						href={ item.href }
						target="_blank"
						rel="noopener noreferrer"
						label={ item.text }
						showTooltip
						aria-label={ item.label }
					/>
				</li>
			) ) }
		</ul>
	);
}
