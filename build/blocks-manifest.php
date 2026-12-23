<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit; // Exit if accessed directly.
}
// This file is generated. Do not modify it manually.
return array(
	'back-to-top' => array(
		'$schema' => 'https://schemas.wp.org/trunk/block.json',
		'apiVersion' => 3,
		'name' => 'designorbital-starter-blocks/back-to-top',
		'version' => '1.0.0',
		'title' => 'Back to Top (DesignOrbital)',
		'category' => 'designorbital-starter-blocks',
		'description' => 'A button that takes visitors back to the top of the page, floating in a corner after they scroll or placed anywhere.',
		'keywords' => array(
			'back to top',
			'scroll to top',
			'top',
			'scroll',
			'button',
			'floating'
		),
		'textdomain' => 'designorbital-starter-blocks',
		'dosbGroup' => 'tools',
		'attributes' => array(
			'backToTopPlacement' => array(
				'type' => 'string',
				'enum' => array(
					'static',
					'fixed'
				),
				'default' => 'fixed'
			),
			'backToTopPosition' => array(
				'type' => 'string',
				'enum' => array(
					'left',
					'right'
				),
				'default' => 'right'
			),
			'backToTopOffsetX' => array(
				'type' => 'number',
				'default' => 24
			),
			'backToTopOffsetY' => array(
				'type' => 'number',
				'default' => 24
			),
			'backToTopShowAfter' => array(
				'type' => 'number',
				'default' => 300
			),
			'backToTopDisplay' => array(
				'type' => 'string',
				'enum' => array(
					'icon',
					'icon-text',
					'text'
				),
				'default' => 'icon'
			),
			'backToTopText' => array(
				'type' => 'string',
				'default' => 'Back to Top'
			),
			'backToTopIconPosition' => array(
				'type' => 'string',
				'enum' => array(
					'before',
					'after',
					'above',
					'below'
				),
				'default' => 'before'
			),
			'backToTopGap' => array(
				'type' => 'number',
				'default' => 8
			),
			'backToTopIcon' => array(
				'type' => 'string',
				'default' => 'arrow-up'
			),
			'backToTopIconSize' => array(
				'type' => 'number',
				'default' => 20
			),
			'backToTopSize' => array(
				'type' => 'number',
				'default' => 48
			),
			'backToTopIconColor' => array(
				'type' => 'string',
				'default' => ''
			),
			'backToTopLabel' => array(
				'type' => 'string',
				'default' => 'Back to top'
			)
		),
		'supports' => array(
			'html' => false,
			'align' => false,
			'className' => true,
			'color' => array(
				'background' => true,
				'text' => true,
				'gradients' => true
			),
			'spacing' => array(
				'margin' => true,
				'padding' => true,
				'__experimentalDefaultControls' => array(
					'padding' => false,
					'margin' => false
				)
			),
			'typography' => array(
				'fontSize' => true,
				'lineHeight' => true,
				'__experimentalFontFamily' => true,
				'__experimentalFontWeight' => true,
				'__experimentalLetterSpacing' => true,
				'__experimentalTextTransform' => true,
				'__experimentalDefaultControls' => array(
					'fontSize' => true
				)
			),
			'__experimentalBorder' => array(
				'color' => true,
				'radius' => true,
				'style' => true,
				'width' => true,
				'__experimentalDefaultControls' => array(
					'radius' => true
				)
			),
			'shadow' => true,
			'interactivity' => true
		),
		'editorScript' => 'file:./index.js',
		'editorStyle' => 'file:./index.css',
		'viewScriptModule' => 'file:./view.js',
		'style' => 'file:./style-index.css',
		'render' => 'file:./render.php'
	),
	'countdown' => array(
		'$schema' => 'https://schemas.wp.org/trunk/block.json',
		'apiVersion' => 3,
		'name' => 'designorbital-starter-blocks/countdown',
		'version' => '1.0.0',
		'title' => 'Countdown Timer (DesignOrbital)',
		'category' => 'designorbital-starter-blocks',
		'description' => 'Count down the days, hours, minutes and seconds to a date, in your site\'s time zone.',
		'keywords' => array(
			'countdown',
			'timer',
			'sale',
			'launch',
			'coming soon',
			'deadline',
			'offer'
		),
		'textdomain' => 'designorbital-starter-blocks',
		'dosbGroup' => 'content',
		'attributes' => array(
			'endDate' => array(
				'type' => 'string',
				'default' => ''
			),
			'showDays' => array(
				'type' => 'boolean',
				'default' => true
			),
			'showHours' => array(
				'type' => 'boolean',
				'default' => true
			),
			'showMinutes' => array(
				'type' => 'boolean',
				'default' => true
			),
			'showSeconds' => array(
				'type' => 'boolean',
				'default' => true
			),
			'showLabels' => array(
				'type' => 'boolean',
				'default' => true
			),
			'labels' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'separator' => array(
				'type' => 'string',
				'default' => ''
			),
			'twoDigits' => array(
				'type' => 'boolean',
				'default' => true
			),
			'justify' => array(
				'type' => 'string',
				'enum' => array(
					'left',
					'center',
					'right'
				),
				'default' => 'center'
			),
			'labelSize' => array(
				'type' => 'number'
			),
			'labelColor' => array(
				'type' => 'string',
				'default' => ''
			),
			'boxColor' => array(
				'type' => 'string',
				'default' => ''
			),
			'expiry' => array(
				'type' => 'string',
				'default' => 'zero'
			),
			'expiredMessage' => array(
				'type' => 'string',
				'default' => ''
			)
		),
		'styles' => array(
			array(
				'name' => 'plain',
				'label' => 'Plain',
				'isDefault' => true
			),
			array(
				'name' => 'boxed',
				'label' => 'Boxed'
			),
			array(
				'name' => 'outlined',
				'label' => 'Outlined'
			)
		),
		'supports' => array(
			'interactivity' => true,
			'html' => false,
			'anchor' => true,
			'align' => array(
				'wide',
				'full'
			),
			'color' => array(
				'background' => true,
				'text' => true,
				'gradients' => true
			),
			'spacing' => array(
				'margin' => true,
				'padding' => true,
				'blockGap' => true,
				'__experimentalDefaultControls' => array(
					'blockGap' => true
				)
			),
			'typography' => array(
				'fontSize' => true,
				'lineHeight' => true,
				'__experimentalFontFamily' => true,
				'__experimentalFontWeight' => true,
				'__experimentalLetterSpacing' => true,
				'__experimentalTextTransform' => true,
				'__experimentalDefaultControls' => array(
					'fontSize' => true
				)
			),
			'__experimentalBorder' => array(
				'color' => true,
				'radius' => true,
				'style' => true,
				'width' => true
			),
			'shadow' => true
		),
		'editorScript' => 'file:./index.js',
		'editorStyle' => 'file:./index.css',
		'style' => 'file:./style-index.css',
		'viewScriptModule' => 'file:./view.js',
		'render' => 'file:./render.php'
	),
	'day-hours' => array(
		'$schema' => 'https://schemas.wp.org/trunk/block.json',
		'apiVersion' => 3,
		'name' => 'designorbital-starter-blocks/day-hours',
		'version' => '0.1.0',
		'title' => 'Day Hours (DesignOrbital)',
		'category' => 'designorbital-starter-blocks',
		'ancestor' => array(
			'designorbital-starter-blocks/hours-days'
		),
		'icon' => 'clock',
		'description' => 'The opening hours of the day, such as 9:00 am – 5:00 pm, or Closed.',
		'textdomain' => 'designorbital-starter-blocks',
		'dosbGroup' => 'content',
		'usesContext' => array(
			'dosb/days',
			'dosb/slots'
		),
		'attributes' => array(
			'closedLabel' => array(
				'type' => 'string',
				'default' => ''
			)
		),
		'supports' => array(
			'html' => false,
			'reusable' => false,
			'color' => array(
				'background' => true,
				'text' => true,
				'link' => false
			),
			'spacing' => array(
				'margin' => true,
				'padding' => true
			),
			'typography' => array(
				'fontSize' => true,
				'lineHeight' => true,
				'textAlign' => true,
				'__experimentalFontFamily' => true,
				'__experimentalFontWeight' => true,
				'__experimentalFontStyle' => true,
				'__experimentalTextTransform' => true,
				'__experimentalTextDecoration' => true,
				'__experimentalLetterSpacing' => true,
				'__experimentalDefaultControls' => array(
					'fontSize' => true
				)
			)
		),
		'editorScript' => 'file:./index.js',
		'editorStyle' => 'file:./index.css',
		'render' => 'file:./render.php',
		'styles' => array(
			array(
				'name' => 'default',
				'label' => 'Default',
				'isDefault' => true
			),
			array(
				'name' => 'chip',
				'label' => 'Chip'
			)
		),
		'style' => 'file:./style-index.css'
	),
	'day-name' => array(
		'$schema' => 'https://schemas.wp.org/trunk/block.json',
		'apiVersion' => 3,
		'name' => 'designorbital-starter-blocks/day-name',
		'version' => '0.1.0',
		'title' => 'Day Name (DesignOrbital)',
		'category' => 'designorbital-starter-blocks',
		'ancestor' => array(
			'designorbital-starter-blocks/hours-days'
		),
		'icon' => 'calendar',
		'description' => 'The name of the day, such as Monday, or a range such as Mon – Fri.',
		'textdomain' => 'designorbital-starter-blocks',
		'dosbGroup' => 'content',
		'usesContext' => array(
			'dosb/days',
			'dosb/dayFormat'
		),
		'supports' => array(
			'html' => false,
			'reusable' => false,
			'color' => array(
				'background' => true,
				'text' => true,
				'link' => false
			),
			'spacing' => array(
				'margin' => true,
				'padding' => true
			),
			'typography' => array(
				'fontSize' => true,
				'lineHeight' => true,
				'textAlign' => true,
				'__experimentalFontFamily' => true,
				'__experimentalFontWeight' => true,
				'__experimentalFontStyle' => true,
				'__experimentalTextTransform' => true,
				'__experimentalTextDecoration' => true,
				'__experimentalLetterSpacing' => true,
				'__experimentalDefaultControls' => array(
					'fontSize' => true
				)
			)
		),
		'editorScript' => 'file:./index.js',
		'editorStyle' => 'file:./index.css',
		'render' => 'file:./render.php',
		'styles' => array(
			array(
				'name' => 'default',
				'label' => 'Default',
				'isDefault' => true
			),
			array(
				'name' => 'badge',
				'label' => 'Badge'
			)
		),
		'style' => 'file:./style-index.css'
	),
	'design-library' => array(
		'$schema' => 'https://schemas.wp.org/trunk/block.json',
		'apiVersion' => 3,
		'name' => 'designorbital-starter-blocks/design-library',
		'version' => '1.0.0',
		'title' => 'Design Library (DesignOrbital)',
		'category' => 'designorbital-starter-blocks',
		'description' => 'Browse ready-made patterns and insert them into your content.',
		'keywords' => array(
			'pattern',
			'page',
			'library',
			'template'
		),
		'textdomain' => 'designorbital-starter-blocks',
		'supports' => array(
			'html' => false,
			'customClassName' => false,
			'reusable' => false
		),
		'dosbGroup' => 'tools',
		'editorScript' => 'file:./index.js',
		'editorStyle' => 'file:./index.css'
	),
	'hours-days' => array(
		'$schema' => 'https://schemas.wp.org/trunk/block.json',
		'apiVersion' => 3,
		'name' => 'designorbital-starter-blocks/hours-days',
		'version' => '0.1.0',
		'title' => 'Hours Days (DesignOrbital)',
		'category' => 'designorbital-starter-blocks',
		'ancestor' => array(
			'designorbital-starter-blocks/opening-hours'
		),
		'icon' => 'list-view',
		'description' => 'Repeats its blocks once for every day of the week. Design one day and every day follows.',
		'textdomain' => 'designorbital-starter-blocks',
		'dosbGroup' => 'content',
		'attributes' => array(
			'highlightToday' => array(
				'type' => 'boolean',
				'default' => true
			),
			'todayBold' => array(
				'type' => 'boolean',
				'default' => true
			),
			'todayTextColor' => array(
				'type' => 'string'
			),
			'customTodayTextColor' => array(
				'type' => 'string'
			),
			'todayBackgroundColor' => array(
				'type' => 'string'
			),
			'customTodayBackgroundColor' => array(
				'type' => 'string'
			)
		),
		'usesContext' => array(
			'dosb/groupDays',
			'dosb/dayFormat',
			'dosb/hoursSource',
			'dosb/ownHours'
		),
		'supports' => array(
			'html' => false,
			'reusable' => false,
			'interactivity' => true,
			'align' => array(
				'wide',
				'full'
			),
			'layout' => true,
			'color' => array(
				'background' => true,
				'text' => true,
				'link' => true
			),
			'spacing' => array(
				'margin' => true,
				'padding' => true,
				'blockGap' => array(
					'__experimentalDefault' => '0.5em'
				)
			),
			'typography' => array(
				'fontSize' => true,
				'lineHeight' => true
			)
		),
		'styles' => array(
			array(
				'name' => 'default',
				'label' => 'Default',
				'isDefault' => true
			),
			array(
				'name' => 'clean',
				'label' => 'Clean list'
			),
			array(
				'name' => 'cards',
				'label' => 'Cards'
			),
			array(
				'name' => 'colorful',
				'label' => 'Colorful'
			),
			array(
				'name' => 'timeline',
				'label' => 'Timeline'
			),
			array(
				'name' => 'menu',
				'label' => 'Menu'
			)
		),
		'editorScript' => 'file:./index.js',
		'editorStyle' => 'file:./index.css',
		'style' => 'file:./style-index.css',
		'viewScriptModule' => 'file:./view.js',
		'render' => 'file:./render.php'
	),
	'image-comparison' => array(
		'$schema' => 'https://schemas.wp.org/trunk/block.json',
		'apiVersion' => 3,
		'name' => 'designorbital-starter-blocks/image-comparison',
		'version' => '1.0.0',
		'title' => 'Image Comparison (DesignOrbital)',
		'category' => 'designorbital-starter-blocks',
		'description' => 'Compare two images with a divider visitors drag, such as before and after.',
		'keywords' => array(
			'before after',
			'compare',
			'comparison',
			'slider',
			'difference',
			'image'
		),
		'textdomain' => 'designorbital-starter-blocks',
		'dosbGroup' => 'content',
		'attributes' => array(
			'beforeId' => array(
				'type' => 'number'
			),
			'beforeUrl' => array(
				'type' => 'string',
				'default' => ''
			),
			'beforeAlt' => array(
				'type' => 'string',
				'default' => ''
			),
			'afterId' => array(
				'type' => 'number'
			),
			'afterUrl' => array(
				'type' => 'string',
				'default' => ''
			),
			'afterAlt' => array(
				'type' => 'string',
				'default' => ''
			),
			'sizeSlug' => array(
				'type' => 'string',
				'default' => 'large'
			),
			'position' => array(
				'type' => 'number',
				'default' => 50
			),
			'direction' => array(
				'type' => 'string',
				'enum' => array(
					'horizontal',
					'vertical'
				),
				'default' => 'horizontal'
			),
			'showLabels' => array(
				'type' => 'boolean',
				'default' => false
			),
			'beforeLabel' => array(
				'type' => 'string',
				'default' => ''
			),
			'afterLabel' => array(
				'type' => 'string',
				'default' => ''
			)
		),
		'supports' => array(
			'interactivity' => true,
			'html' => false,
			'anchor' => true,
			'align' => array(
				'wide',
				'full'
			),
			'dimensions' => array(
				'aspectRatio' => true
			),
			'spacing' => array(
				'margin' => true
			),
			'__experimentalBorder' => array(
				'color' => true,
				'radius' => true,
				'style' => true,
				'width' => true
			),
			'shadow' => true
		),
		'editorScript' => 'file:./index.js',
		'style' => 'file:./style-index.css',
		'viewScriptModule' => 'file:./view.js',
		'render' => 'file:./render.php'
	),
	'number-counter' => array(
		'$schema' => 'https://schemas.wp.org/trunk/block.json',
		'apiVersion' => 3,
		'name' => 'designorbital-starter-blocks/number-counter',
		'version' => '1.0.0',
		'title' => 'Number Counter (DesignOrbital)',
		'category' => 'designorbital-starter-blocks',
		'description' => 'Count up to a number when it scrolls into view, with a prefix, a suffix and your site\'s number format.',
		'keywords' => array(
			'counter',
			'count up',
			'number',
			'stats',
			'statistics',
			'figures'
		),
		'textdomain' => 'designorbital-starter-blocks',
		'dosbGroup' => 'content',
		'attributes' => array(
			'startNumber' => array(
				'type' => 'number',
				'default' => 0
			),
			'endNumber' => array(
				'type' => 'number',
				'default' => 100
			),
			'decimals' => array(
				'type' => 'number',
				'default' => 0
			),
			'separator' => array(
				'type' => 'boolean',
				'default' => true
			),
			'prefix' => array(
				'type' => 'string',
				'default' => ''
			),
			'suffix' => array(
				'type' => 'string',
				'default' => ''
			),
			'duration' => array(
				'type' => 'number',
				'default' => 2
			),
			'repeat' => array(
				'type' => 'boolean',
				'default' => false
			),
			'tagName' => array(
				'type' => 'string',
				'enum' => array(
					'div',
					'p',
					'span',
					'h1',
					'h2',
					'h3',
					'h4',
					'h5',
					'h6'
				),
				'default' => 'div'
			)
		),
		'supports' => array(
			'interactivity' => true,
			'html' => false,
			'anchor' => true,
			'color' => array(
				'background' => true,
				'text' => true,
				'gradients' => true
			),
			'spacing' => array(
				'margin' => true,
				'padding' => true
			),
			'typography' => array(
				'fontSize' => true,
				'lineHeight' => true,
				'textAlign' => true,
				'__experimentalFontFamily' => true,
				'__experimentalFontWeight' => true,
				'__experimentalLetterSpacing' => true,
				'__experimentalTextTransform' => true,
				'__experimentalDefaultControls' => array(
					'fontSize' => true,
					'textAlign' => true
				)
			),
			'__experimentalBorder' => array(
				'color' => true,
				'radius' => true,
				'style' => true,
				'width' => true
			),
			'shadow' => true
		),
		'editorScript' => 'file:./index.js',
		'style' => 'file:./style-index.css',
		'viewScriptModule' => 'file:./view.js',
		'render' => 'file:./render.php'
	),
	'open-status' => array(
		'$schema' => 'https://schemas.wp.org/trunk/block.json',
		'apiVersion' => 3,
		'name' => 'designorbital-starter-blocks/open-status',
		'version' => '0.1.0',
		'title' => 'Open Status (DesignOrbital)',
		'category' => 'designorbital-starter-blocks',
		'icon' => 'store',
		'description' => 'Shows whether you are open now and when that changes, such as “Open now · closes at 5:00 pm”. Stays right on cached pages.',
		'keywords' => array(
			'open now',
			'closed',
			'business hours',
			'opening hours'
		),
		'textdomain' => 'designorbital-starter-blocks',
		'dosbGroup' => 'content',
		'attributes' => array(
			'openLabel' => array(
				'type' => 'string',
				'default' => ''
			),
			'closedLabel' => array(
				'type' => 'string',
				'default' => ''
			),
			'showDetail' => array(
				'type' => 'boolean',
				'default' => true
			),
			'marker' => array(
				'type' => 'string',
				'default' => 'none'
			),
			'openColor' => array(
				'type' => 'string'
			),
			'closedColor' => array(
				'type' => 'string'
			),
			'hoursSource' => array(
				'type' => 'string',
				'enum' => array(
					'site',
					'block'
				),
				'default' => 'site'
			),
			'ownHours' => array(
				'type' => 'object'
			)
		),
		'usesContext' => array(
			'dosb/hoursSource',
			'dosb/ownHours'
		),
		'supports' => array(
			'html' => false,
			'interactivity' => true,
			'color' => array(
				'background' => true,
				'text' => true,
				'link' => false
			),
			'spacing' => array(
				'margin' => true,
				'padding' => true
			),
			'__experimentalBorder' => array(
				'color' => true,
				'radius' => true,
				'style' => true,
				'width' => true
			),
			'typography' => array(
				'fontSize' => true,
				'lineHeight' => true,
				'textAlign' => true,
				'__experimentalFontFamily' => true,
				'__experimentalFontWeight' => true,
				'__experimentalFontStyle' => true,
				'__experimentalTextTransform' => true,
				'__experimentalLetterSpacing' => true,
				'__experimentalDefaultControls' => array(
					'fontSize' => true
				)
			)
		),
		'styles' => array(
			array(
				'name' => 'default',
				'label' => 'Default',
				'isDefault' => true
			),
			array(
				'name' => 'pill',
				'label' => 'Pill'
			),
			array(
				'name' => 'banner',
				'label' => 'Banner'
			)
		),
		'editorScript' => 'file:./index.js',
		'editorStyle' => 'file:./index.css',
		'style' => 'file:./style-index.css',
		'viewScriptModule' => 'file:./view.js',
		'render' => 'file:./render.php'
	),
	'opening-hours' => array(
		'$schema' => 'https://schemas.wp.org/trunk/block.json',
		'apiVersion' => 3,
		'name' => 'designorbital-starter-blocks/opening-hours',
		'version' => '0.1.0',
		'title' => 'Opening Hours (DesignOrbital)',
		'category' => 'designorbital-starter-blocks',
		'icon' => 'clock',
		'description' => 'Show your opening hours, designed with WordPress blocks. Set the hours once and every Opening Hours block on the site follows, or give a block its own.',
		'keywords' => array(
			'business hours',
			'open now',
			'store hours',
			'schedule'
		),
		'textdomain' => 'designorbital-starter-blocks',
		'dosbGroup' => 'content',
		'attributes' => array(
			'dayFormat' => array(
				'type' => 'string',
				'enum' => array(
					'long',
					'short'
				),
				'default' => 'long'
			),
			'groupDays' => array(
				'type' => 'boolean',
				'default' => false
			),
			'hoursSource' => array(
				'type' => 'string',
				'enum' => array(
					'site',
					'block'
				),
				'default' => 'site'
			),
			'ownHours' => array(
				'type' => 'object'
			)
		),
		'providesContext' => array(
			'dosb/dayFormat' => 'dayFormat',
			'dosb/groupDays' => 'groupDays',
			'dosb/hoursSource' => 'hoursSource',
			'dosb/ownHours' => 'ownHours'
		),
		'supports' => array(
			'html' => false,
			'anchor' => true,
			'align' => array(
				'wide',
				'full'
			),
			'color' => array(
				'background' => true,
				'text' => true,
				'link' => true,
				'heading' => true
			),
			'spacing' => array(
				'margin' => array(
					'top',
					'bottom'
				),
				'padding' => true
			),
			'__experimentalBorder' => array(
				'color' => true,
				'radius' => true,
				'style' => true,
				'width' => true
			)
		),
		'editorScript' => 'file:./index.js',
		'editorStyle' => 'file:./index.css',
		'styles' => array(
			array(
				'name' => 'default',
				'label' => 'Default',
				'isDefault' => true
			),
			array(
				'name' => 'card',
				'label' => 'Card'
			)
		),
		'style' => 'file:./style-index.css',
		'render' => 'file:./render.php'
	),
	'price-options' => array(
		'$schema' => 'https://schemas.wp.org/trunk/block.json',
		'apiVersion' => 3,
		'name' => 'designorbital-starter-blocks/price-options',
		'version' => '1.0.0',
		'title' => 'Price Options (DesignOrbital)',
		'category' => 'designorbital-starter-blocks',
		'ancestor' => array(
			'designorbital-starter-blocks/price-switcher'
		),
		'description' => 'The buttons visitors use to pick an option of the Price Switcher.',
		'keywords' => array(
			'buttons',
			'toggle'
		),
		'textdomain' => 'designorbital-starter-blocks',
		'dosbGroup' => 'content',
		'attributes' => array(
			'activeBackground' => array(
				'type' => 'string'
			),
			'activeColor' => array(
				'type' => 'string'
			)
		),
		'usesContext' => array(
			'dosb/priceOptions',
			'dosb/priceSelected',
			'dosb/priceLabel'
		),
		'supports' => array(
			'html' => false,
			'anchor' => true,
			'interactivity' => true,
			'layout' => array(
				'allowSwitching' => false,
				'allowVerticalAlignment' => false,
				'default' => array(
					'type' => 'flex',
					'flexWrap' => 'wrap'
				)
			),
			'color' => array(
				'background' => true,
				'text' => true
			),
			'typography' => array(
				'fontSize' => true,
				'lineHeight' => true,
				'textAlign' => true,
				'__experimentalFontFamily' => true,
				'__experimentalFontWeight' => true,
				'__experimentalFontStyle' => true,
				'__experimentalTextTransform' => true,
				'__experimentalLetterSpacing' => true,
				'__experimentalDefaultControls' => array(
					'fontSize' => true
				)
			),
			'spacing' => array(
				'margin' => array(
					'top',
					'bottom'
				),
				'blockGap' => true
			)
		),
		'styles' => array(
			array(
				'name' => 'default',
				'label' => 'Buttons',
				'isDefault' => true
			),
			array(
				'name' => 'segmented',
				'label' => 'One bar'
			)
		),
		'editorScript' => 'file:./index.js',
		'style' => 'file:./style-index.css',
		'render' => 'file:./render.php'
	),
	'price-switcher' => array(
		'$schema' => 'https://schemas.wp.org/trunk/block.json',
		'apiVersion' => 3,
		'name' => 'designorbital-starter-blocks/price-switcher',
		'version' => '1.0.0',
		'title' => 'Price Switcher (DesignOrbital)',
		'category' => 'designorbital-starter-blocks',
		'description' => 'Show one price at a time: visitors pick an option, such as a size or monthly and yearly, and every price inside follows.',
		'keywords' => array(
			'pricing',
			'toggle',
			'size',
			'monthly',
			'yearly'
		),
		'textdomain' => 'designorbital-starter-blocks',
		'dosbGroup' => 'content',
		'attributes' => array(
			'options' => array(
				'type' => 'array',
				'default' => array(
					
				),
				'items' => array(
					'type' => 'object'
				)
			),
			'selected' => array(
				'type' => 'number',
				'default' => 0
			),
			'label' => array(
				'type' => 'string',
				'default' => ''
			)
		),
		'providesContext' => array(
			'dosb/priceOptions' => 'options',
			'dosb/priceSelected' => 'selected',
			'dosb/priceLabel' => 'label'
		),
		'supports' => array(
			'html' => false,
			'anchor' => true,
			'align' => array(
				'wide',
				'full'
			),
			'interactivity' => true,
			'layout' => true,
			'color' => array(
				'background' => true,
				'text' => true,
				'link' => true,
				'heading' => true
			),
			'spacing' => array(
				'margin' => array(
					'top',
					'bottom'
				),
				'padding' => true,
				'blockGap' => true
			),
			'__experimentalBorder' => array(
				'color' => true,
				'radius' => true,
				'style' => true,
				'width' => true
			)
		),
		'editorScript' => 'file:./index.js',
		'editorStyle' => 'file:./index.css',
		'viewScriptModule' => 'file:./view.js',
		'render' => 'file:./render.php'
	),
	'product-colors' => array(
		'$schema' => 'https://schemas.wp.org/trunk/block.json',
		'apiVersion' => 3,
		'name' => 'designorbital-starter-blocks/product-colors',
		'version' => '1.0.0',
		'title' => 'Product Colors (DesignOrbital)',
		'category' => 'designorbital-starter-blocks',
		'description' => 'Show the colors a WooCommerce product comes in as small dots, for example on the cards of your shop page.',
		'keywords' => array(
			'woocommerce',
			'swatches',
			'color swatch',
			'variations',
			'product'
		),
		'textdomain' => 'designorbital-starter-blocks',
		'dosbGroup' => 'woocommerce',
		'dosbRequires' => 'woocommerce',
		'usesContext' => array(
			'postId',
			'postType'
		),
		'attributes' => array(
			'attribute' => array(
				'type' => 'string',
				'default' => ''
			),
			'dotSize' => array(
				'type' => 'number',
				'default' => 14
			),
			'dotGap' => array(
				'type' => 'number',
				'default' => 6
			),
			'linkColors' => array(
				'type' => 'boolean',
				'default' => false
			)
		),
		'supports' => array(
			'html' => false,
			'interactivity' => array(
				'clientNavigation' => true
			),
			'spacing' => array(
				'margin' => true,
				'padding' => true
			),
			'typography' => array(
				'textAlign' => true
			)
		),
		'editorScript' => 'file:./index.js',
		'editorStyle' => 'file:./index.css',
		'style' => 'file:./style-index.css',
		'render' => 'file:./render.php'
	),
	'progress-bar' => array(
		'$schema' => 'https://schemas.wp.org/trunk/block.json',
		'apiVersion' => 3,
		'name' => 'designorbital-starter-blocks/progress-bar',
		'version' => '1.0.0',
		'title' => 'Progress Bar (DesignOrbital)',
		'category' => 'designorbital-starter-blocks',
		'description' => 'Show a skill, goal or any value as a bar that fills when it scrolls into view, with a label, the value and stripes.',
		'keywords' => array(
			'progress',
			'bar',
			'skill',
			'percentage',
			'goal',
			'stats'
		),
		'textdomain' => 'designorbital-starter-blocks',
		'dosbGroup' => 'content',
		'attributes' => array(
			'textAlign' => array(
				'type' => 'string'
			),
			'progressBarTitle' => array(
				'type' => 'string',
				'default' => 'Web Design'
			),
			'progressBarTitleTag' => array(
				'type' => 'string',
				'enum' => array(
					'h1',
					'h2',
					'h3',
					'h4',
					'h5',
					'h6',
					'div',
					'span',
					'p'
				),
				'default' => 'div'
			),
			'progressBarValue' => array(
				'type' => 'number',
				'default' => 75
			),
			'progressBarMax' => array(
				'type' => 'number',
				'default' => 100
			),
			'progressBarShowValue' => array(
				'type' => 'boolean',
				'default' => true
			),
			'progressBarSuffix' => array(
				'type' => 'string',
				'default' => '%'
			),
			'progressBarValuePosition' => array(
				'type' => 'string',
				'enum' => array(
					'top',
					'inside'
				),
				'default' => 'top'
			),
			'progressBarThickness' => array(
				'type' => 'number',
				'default' => 10
			),
			'progressBarRounded' => array(
				'type' => 'boolean',
				'default' => true
			),
			'progressBarStriped' => array(
				'type' => 'boolean',
				'default' => false
			),
			'progressBarStripedAnimated' => array(
				'type' => 'boolean',
				'default' => false
			),
			'progressBarFillColor' => array(
				'type' => 'string',
				'default' => ''
			),
			'progressBarFillGradient' => array(
				'type' => 'string',
				'default' => ''
			),
			'progressBarTrackColor' => array(
				'type' => 'string',
				'default' => ''
			),
			'progressBarValueColor' => array(
				'type' => 'string',
				'default' => ''
			),
			'progressBarValueSize' => array(
				'type' => 'string',
				'default' => ''
			),
			'progressBarAnimate' => array(
				'type' => 'boolean',
				'default' => true
			),
			'progressBarDuration' => array(
				'type' => 'number',
				'default' => 1.5
			)
		),
		'supports' => array(
			'html' => false,
			'align' => false,
			'className' => true,
			'color' => array(
				'background' => false,
				'text' => true,
				'gradients' => false
			),
			'spacing' => array(
				'margin' => true,
				'__experimentalDefaultControls' => array(
					'margin' => false
				)
			),
			'typography' => array(
				'fontSize' => true,
				'lineHeight' => true,
				'__experimentalFontFamily' => true,
				'__experimentalFontWeight' => true,
				'__experimentalFontStyle' => true,
				'__experimentalLetterSpacing' => true,
				'__experimentalTextTransform' => true,
				'__experimentalDefaultControls' => array(
					'fontSize' => true
				)
			),
			'interactivity' => true
		),
		'editorScript' => 'file:./index.js',
		'viewScriptModule' => 'file:./view.js',
		'style' => 'file:./style-index.css',
		'render' => 'file:./render.php'
	),
	'rotating-badge' => array(
		'$schema' => 'https://schemas.wp.org/trunk/block.json',
		'apiVersion' => 3,
		'name' => 'designorbital-starter-blocks/rotating-badge',
		'version' => '1.0.0',
		'title' => 'Rotating Badge (DesignOrbital)',
		'category' => 'designorbital-starter-blocks',
		'description' => 'Text on a circle that turns around an image, a number or a heading, such as a "25+ years of experience" badge.',
		'keywords' => array(
			'badge',
			'circle text',
			'circular text',
			'rotating text',
			'spinning',
			'stamp',
			'seal'
		),
		'textdomain' => 'designorbital-starter-blocks',
		'dosbGroup' => 'content',
		'attributes' => array(
			'text' => array(
				'type' => 'string',
				'default' => 'Years of experience'
			),
			'separator' => array(
				'type' => 'string',
				'default' => '•'
			),
			'repeat' => array(
				'type' => 'number',
				'default' => 2
			),
			'textSize' => array(
				'type' => 'number',
				'default' => 16
			),
			'startAngle' => array(
				'type' => 'number',
				'default' => 0
			),
			'fitText' => array(
				'type' => 'boolean',
				'default' => true
			),
			'ringInset' => array(
				'type' => 'number',
				'default' => 0
			),
			'centerBackground' => array(
				'type' => 'string',
				'default' => ''
			),
			'centerColor' => array(
				'type' => 'string',
				'default' => ''
			),
			'size' => array(
				'type' => 'object',
				'default' => array(
					'base' => 200
				)
			),
			'centerSize' => array(
				'type' => 'object',
				'default' => array(
					'base' => 100
				)
			),
			'spin' => array(
				'type' => 'boolean',
				'default' => true
			),
			'speed' => array(
				'type' => 'number',
				'default' => 15
			),
			'direction' => array(
				'type' => 'string',
				'enum' => array(
					'clockwise',
					'counterclockwise'
				),
				'default' => 'clockwise'
			),
			'pauseOnHover' => array(
				'type' => 'boolean',
				'default' => false
			),
			'url' => array(
				'type' => 'string',
				'default' => ''
			),
			'linkTarget' => array(
				'type' => 'string',
				'default' => ''
			),
			'rel' => array(
				'type' => 'string',
				'default' => ''
			)
		),
		'supports' => array(
			'html' => false,
			'align' => array(
				'left',
				'center',
				'right'
			),
			'color' => array(
				'text' => true,
				'background' => true,
				'gradients' => true,
				'link' => false
			),
			'spacing' => array(
				'margin' => true
			),
			'__experimentalBorder' => array(
				'color' => true,
				'radius' => true,
				'style' => true,
				'width' => true
			),
			'shadow' => true,
			'typography' => array(
				'__experimentalFontFamily' => true,
				'__experimentalFontWeight' => true,
				'__experimentalFontStyle' => true,
				'__experimentalTextTransform' => true,
				'__experimentalTextDecoration' => true,
				'__experimentalLetterSpacing' => true
			)
		),
		'allowedBlocks' => array(
			'core/image',
			'core/heading',
			'core/paragraph',
			'designorbital-starter-blocks/number-counter'
		),
		'editorScript' => 'file:./index.js',
		'editorStyle' => 'file:./index.css',
		'style' => 'file:./style-index.css',
		'render' => 'file:./render.php'
	),
	'slide' => array(
		'$schema' => 'https://schemas.wp.org/trunk/block.json',
		'apiVersion' => 3,
		'name' => 'designorbital-starter-blocks/slide',
		'version' => '1.0.0',
		'title' => 'Slide (DesignOrbital)',
		'category' => 'designorbital-starter-blocks',
		'parent' => array(
			'designorbital-starter-blocks/slider'
		),
		'description' => 'One slide of a Slider. Add any blocks inside it.',
		'keywords' => array(
			'carousel',
			'slideshow'
		),
		'textdomain' => 'designorbital-starter-blocks',
		'supports' => array(
			'html' => false,
			'anchor' => true,
			'reusable' => false,
			'color' => array(
				'background' => true,
				'text' => true,
				'gradients' => true,
				'link' => true
			),
			'background' => array(
				'backgroundImage' => true,
				'backgroundSize' => true
			),
			'spacing' => array(
				'padding' => true,
				'blockGap' => true
			),
			'dimensions' => array(
				'minHeight' => true
			),
			'__experimentalBorder' => array(
				'color' => true,
				'radius' => true,
				'style' => true,
				'width' => true
			),
			'layout' => array(
				'allowSwitching' => true,
				'default' => array(
					'type' => 'default'
				)
			)
		),
		'editorScript' => 'file:./index.js',
		'render' => 'file:./render.php'
	),
	'slider' => array(
		'$schema' => 'https://schemas.wp.org/trunk/block.json',
		'apiVersion' => 3,
		'name' => 'designorbital-starter-blocks/slider',
		'version' => '1.0.0',
		'title' => 'Slider (DesignOrbital)',
		'category' => 'designorbital-starter-blocks',
		'description' => 'Show slides one after another, with arrows, pagination and optional autoplay.',
		'keywords' => array(
			'carousel',
			'slideshow',
			'swiper',
			'testimonials',
			'logos'
		),
		'textdomain' => 'designorbital-starter-blocks',
		'dosbGroup' => 'content',
		'allowedBlocks' => array(
			'designorbital-starter-blocks/slide'
		),
		'attributes' => array(
			'settings' => array(
				'type' => 'object',
				'default' => array(
					
				)
			)
		),
		'supports' => array(
			'html' => false,
			'anchor' => true,
			'align' => array(
				'wide',
				'full'
			),
			'color' => array(
				'background' => true,
				'text' => true,
				'gradients' => true
			),
			'spacing' => array(
				'margin' => true,
				'padding' => true
			),
			'__experimentalBorder' => array(
				'color' => true,
				'radius' => true,
				'style' => true,
				'width' => true
			)
		),
		'editorScript' => 'file:./index.js',
		'style' => 'dosb-slider',
		'viewScript' => 'dosb-slider',
		'render' => 'file:./render.php'
	),
	'switch-price' => array(
		'$schema' => 'https://schemas.wp.org/trunk/block.json',
		'apiVersion' => 3,
		'name' => 'designorbital-starter-blocks/switch-price',
		'version' => '1.0.0',
		'title' => 'Switch Price (DesignOrbital)',
		'category' => 'designorbital-starter-blocks',
		'ancestor' => array(
			'designorbital-starter-blocks/price-switcher'
		),
		'description' => 'A price that changes with the option picked in the Price Switcher.',
		'keywords' => array(
			'cost',
			'amount'
		),
		'textdomain' => 'designorbital-starter-blocks',
		'dosbGroup' => 'content',
		'attributes' => array(
			'prices' => array(
				'type' => 'array',
				'default' => array(
					
				),
				'items' => array(
					'type' => 'string'
				)
			),
			'prefix' => array(
				'type' => 'string',
				'default' => ''
			),
			'suffix' => array(
				'type' => 'string',
				'default' => ''
			)
		),
		'usesContext' => array(
			'dosb/priceOptions',
			'dosb/priceSelected'
		),
		'supports' => array(
			'html' => false,
			'anchor' => true,
			'interactivity' => true,
			'color' => array(
				'background' => true,
				'text' => true
			),
			'typography' => array(
				'fontSize' => true,
				'lineHeight' => true,
				'textAlign' => true,
				'__experimentalFontFamily' => true,
				'__experimentalFontWeight' => true,
				'__experimentalFontStyle' => true,
				'__experimentalTextTransform' => true,
				'__experimentalLetterSpacing' => true,
				'__experimentalDefaultControls' => array(
					'fontSize' => true
				)
			),
			'spacing' => array(
				'margin' => true,
				'padding' => true
			)
		),
		'editorScript' => 'file:./index.js',
		'style' => 'file:./style-index.css',
		'render' => 'file:./render.php'
	)
);
