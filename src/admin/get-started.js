/**
 * The Get started screen: the first steps with patterns, blocks and extensions.
 */

/**
 * WordPress dependencies
 */
import { Button } from '@wordpress/components';
import { Icon, blockDefault, layout, plugins } from '@wordpress/icons';
import { __ } from '@wordpress/i18n';

/**
 * The Get started screen.
 *
 * @return {Element} Screen.
 */
export default function GetStarted() {
	const guides = [
		{
			icon: layout,
			title: __(
				'Insert a ready-made pattern',
				'designorbital-starter-blocks'
			),
			steps: [
				__(
					'Open a page, or a template in the Site Editor.',
					'designorbital-starter-blocks'
				),
				__(
					'Click Design Library in the top toolbar.',
					'designorbital-starter-blocks'
				),
				__(
					'Select one or more patterns and insert them.',
					'designorbital-starter-blocks'
				),
				__(
					'Change the texts and images to your own.',
					'designorbital-starter-blocks'
				),
			],
			href: window.dosbAdmin.newPageUrl,
			action: __( 'Add a new page', 'designorbital-starter-blocks' ),
		},
		{
			icon: blockDefault,
			title: __( 'Add a block', 'designorbital-starter-blocks' ),
			steps: [
				__(
					'In the editor, click + to open the block inserter.',
					'designorbital-starter-blocks'
				),
				__(
					'Search for a block, such as Slider or Countdown Timer.',
					'designorbital-starter-blocks'
				),
				__(
					'Set it up in the sidebar on the right.',
					'designorbital-starter-blocks'
				),
			],
			href: '#/blocks',
			action: __( 'See all blocks', 'designorbital-starter-blocks' ),
		},
		{
			icon: plugins,
			title: __( 'Use an extension', 'designorbital-starter-blocks' ),
			steps: [
				__(
					'Extensions add options to WordPress’s own blocks, and they are all on from the start.',
					'designorbital-starter-blocks'
				),
				__(
					'In the editor, select a block, such as an image or a group.',
					'designorbital-starter-blocks'
				),
				__(
					'In the sidebar, look for the panels whose names end in “(DesignOrbital)”.',
					'designorbital-starter-blocks'
				),
			],
			href: '#/extensions',
			action: __( 'See all extensions', 'designorbital-starter-blocks' ),
		},
	];

	return (
		<>
			<header className="dosb-app__header">
				<h1>{ __( 'Get started', 'designorbital-starter-blocks' ) }</h1>
			</header>
			<div className="dosb-guides">
				{ guides.map( ( { icon, title, steps, href, action } ) => (
					<section key={ title } className="dosb-help-card">
						<h2>
							<Icon icon={ icon } size={ 24 } />
							{ title }
						</h2>
						<ol>
							{ steps.map( ( step ) => (
								<li key={ step }>{ step }</li>
							) ) }
						</ol>
						<Button
							__next40pxDefaultSize
							variant="secondary"
							href={ href }
						>
							{ action }
						</Button>
					</section>
				) ) }
			</div>
		</>
	);
}
