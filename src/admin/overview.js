/**
 * WordPress dependencies
 */
import { Button } from '@wordpress/components';
import { Icon, blockDefault, plugins } from '@wordpress/icons';
import { __, sprintf } from '@wordpress/i18n';

/**
 * How many blocks and extensions are switched on, with a way to change it.
 *
 * @param {Object}   props            Props.
 * @param {Object[]} props.blocks     Block cards.
 * @param {Object[]} props.extensions Extension cards.
 * @return {Element} Cards.
 */
export default function Overview( { blocks, extensions } ) {
	const cards = [
		{
			id: 'blocks',
			items: blocks,
			icon: blockDefault,
			title: __( 'Blocks', 'designorbital-starter-blocks' ),
			text: __(
				'Add these from the block inserter. Switch off the ones you don’t use.',
				'designorbital-starter-blocks'
			),
			action: __( 'Manage blocks', 'designorbital-starter-blocks' ),
		},
		{
			id: 'extensions',
			items: extensions,
			icon: plugins,
			title: __( 'Extensions', 'designorbital-starter-blocks' ),
			text: __(
				'New options for WordPress’s own blocks. Switch off the ones you don’t use.',
				'designorbital-starter-blocks'
			),
			action: __( 'Manage extensions', 'designorbital-starter-blocks' ),
		},
	];

	return (
		<div className="dosb-dashboard__cards">
			{ cards.map( ( { id, items, icon, title, text, action } ) => {
				const available = items.filter( ( { locked } ) => ! locked );

				return (
					<section key={ id } className="dosb-help-card">
						<h2>
							<Icon icon={ icon } size={ 24 } />
							{ title }
						</h2>
						<p className="dosb-overview__count">
							{ sprintf(
								/* translators: 1: number switched on, 2: total number. */
								__(
									'%1$d of %2$d on',
									'designorbital-starter-blocks'
								),
								available.filter( ( { enabled } ) => enabled )
									.length,
								available.length
							) }
						</p>
						<p>{ text }</p>
						<Button
							__next40pxDefaultSize
							variant="secondary"
							href={ `#/${ id }` }
						>
							{ action }
						</Button>
					</section>
				);
			} ) }
		</div>
	);
}
