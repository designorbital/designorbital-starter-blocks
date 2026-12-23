<?php
/**
 * Reading the hours: week order, grouped days, formatted times and whether
 * the business is open now.
 *
 * The same rules run in the browser (src/shared/opening-hours/status.js), so a cached page
 * still shows the right status. Keep both in step.
 *
 * @package DesignOrbitalStarterBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * The Interactivity API store of the front end. Not the text domain: the Pro
 * build rewrites that exact string in JavaScript.
 */
define( 'DOSB_STORE', 'dosb-opening-hours' );

/**
 * Returns the day keys in the site's week order (Settings → General → Week
 * Starts On).
 *
 * @return string[] Day keys.
 */
function dosb_get_week() {
	$keys  = dosb_get_day_keys();
	$start = (int) get_option( 'start_of_week', 1 ) % 7;

	return array_merge( array_slice( $keys, $start ), array_slice( $keys, 0, $start ) );
}

/**
 * Puts days next to each other with the same hours into one group, such as
 * Monday to Friday.
 *
 * @param array    $hours Hours by day key.
 * @param string[] $week  Day keys in week order.
 * @return array[] Groups of day keys.
 */
function dosb_group_days( $hours, $week ) {
	$groups = array();

	foreach ( $week as $day ) {
		$last = count( $groups ) - 1;

		if ( $last >= 0 && $hours[ end( $groups[ $last ] ) ] === $hours[ $day ] ) {
			$groups[ $last ][] = $day;
		} else {
			$groups[] = array( $day );
		}
	}

	return $groups;
}

/**
 * Formats a "HH:MM" time with the site's time format. The spaces inside it
 * do not break, so "pm" never starts a new line.
 *
 * @param string $time Time, such as 17:30.
 * @return string Formatted time, such as 5:30 pm.
 */
function dosb_format_time( $time ) {
	list( $hour, $minute ) = array_map( 'intval', explode( ':', $time ) );

	$text = wp_date( get_option( 'time_format', 'H:i' ), gmmktime( $hour, $minute, 0, 1, 1, 2000 ), new DateTimeZone( 'UTC' ) );

	return str_replace( ' ', "\u{00A0}", $text );
}

/**
 * Whether a slot is open all day (00:00 to 00:00).
 *
 * @param array $slot Time slot.
 * @return bool Whether the slot lasts the whole day.
 */
function dosb_is_all_day( $slot ) {
	return '00:00' === $slot['open'] && '00:00' === $slot['close'];
}

/**
 * Turns a "HH:MM" time into minutes after midnight.
 *
 * @param string $time Time.
 * @return int Minutes.
 */
function dosb_minutes( $time ) {
	list( $hour, $minute ) = array_map( 'intval', explode( ':', $time ) );

	return $hour * 60 + $minute;
}

/**
 * Returns the hours of one day as text, such as "9:00 am – 5:00 pm".
 *
 * @param array  $slots        Time slots of the day.
 * @param string $closed_label Text for a closed day.
 * @return string Hours text.
 */
function dosb_slots_text( $slots, $closed_label ) {
	if ( empty( $slots ) ) {
		return $closed_label;
	}

	$parts = array();

	foreach ( $slots as $slot ) {
		$parts[] = dosb_is_all_day( $slot )
			? __( 'Open 24 hours', 'designorbital-starter-blocks' )
			: dosb_format_time( $slot['open'] ) . "\u{00A0}– " . dosb_format_time( $slot['close'] );
	}

	$text = array_shift( $parts );

	foreach ( $parts as $part ) {
		/* translators: two time ranges of one day. 1: first, such as 9:00 – 12:00. 2: second, such as 13:00 – 17:00. */
		$text = sprintf( __( '%1$s, %2$s', 'designorbital-starter-blocks' ), $text, $part );
	}

	return $text;
}

/**
 * Returns the current day and time in the site's time zone.
 *
 * @return array Day number (0 = Sunday), minutes after midnight, and the date.
 */
function dosb_get_now() {
	$now = new DateTimeImmutable( 'now', wp_timezone() );

	return array(
		'day'     => (int) $now->format( 'w' ),
		'minutes' => (int) $now->format( 'G' ) * 60 + (int) $now->format( 'i' ),
		'year'    => (int) $now->format( 'Y' ),
		'month'   => (int) $now->format( 'n' ),
		'date'    => (int) $now->format( 'j' ),
	);
}

/**
 * Returns a function that gives the slots of the day a number of days away
 * from today (-1 is yesterday).
 *
 * @param array $hours Hours by day key.
 * @param array $now   Result of dosb_get_now().
 * @return callable Slots by day offset.
 */
function dosb_get_slots_for( $hours, $now ) {
	$keys = dosb_get_day_keys();

	$slots_for = static function ( $offset ) use ( $hours, $now, $keys ) {
		$key = $keys[ ( ( $now['day'] + $offset ) % 7 + 7 ) % 7 ];

		return isset( $hours[ $key ] ) ? $hours[ $key ] : array();
	};

	/**
	 * Filters the function that gives the hours of a day, by days from today.
	 *
	 * Other code can change the hours of given dates.
	 *
	 * @param callable $slots_for Receives the day offset, returns its slots.
	 * @param array    $now       Current day, minutes and date.
	 */
	return apply_filters( 'dosb_slots_for', $slots_for, $now );
}

/**
 * Returns the weeks the Hours Days block prints: one, with the weekly hours.
 *
 * @param array $hours Hours by day key.
 * @param array $now   Result of dosb_get_now().
 * @return array[] Weeks: `hours` by day key, `is_shown`, and `context`, extra
 *                 data for the rows of that week in the browser.
 */
function dosb_get_list_weeks( $hours, $now ) {
	$weeks = array(
		array(
			'hours'    => $hours,
			'is_shown' => true,
			'context'  => array(),
		),
	);

	/**
	 * Filters the weeks of the hours list.
	 *
	 * Other code can add weeks with other hours. Only the rows of a week with
	 * `is_shown` are visible; the browser can change that with the context.
	 *
	 * @param array[] $weeks Weeks.
	 * @param array   $now   Current day, minutes and date.
	 */
	return apply_filters( 'dosb_list_weeks', $weeks, $now );
}

/**
 * Works out whether the business is open, and when that changes.
 *
 * @param callable $slots_for Slots by day offset, from dosb_get_slots_for().
 * @param int      $minutes   Minutes after midnight now.
 * @return array `is_open`, `time` (closing or next opening, or null) and
 *               `in_days` (days until the next opening, or null).
 */
function dosb_get_status( $slots_for, $minutes ) {
	// A slot from yesterday that runs past midnight.
	foreach ( $slots_for( -1 ) as $slot ) {
		$open  = dosb_minutes( $slot['open'] );
		$close = dosb_minutes( $slot['close'] );

		if ( ! dosb_is_all_day( $slot ) && $close <= $open && $minutes < $close ) {
			return array(
				'is_open' => true,
				'time'    => $slot['close'],
				'in_days' => null,
			);
		}
	}

	foreach ( $slots_for( 0 ) as $slot ) {
		$open  = dosb_minutes( $slot['open'] );
		$close = dosb_minutes( $slot['close'] );

		if ( dosb_is_all_day( $slot ) ) {
			return array(
				'is_open' => true,
				'time'    => null,
				'in_days' => null,
			);
		}

		if ( $close <= $open ? $minutes >= $open : ( $minutes >= $open && $minutes < $close ) ) {
			return array(
				'is_open' => true,
				'time'    => $slot['close'],
				'in_days' => null,
			);
		}
	}

	for ( $offset = 0; $offset <= 7; $offset++ ) {
		$next = null;

		foreach ( $slots_for( $offset ) as $slot ) {
			$open = dosb_minutes( $slot['open'] );

			if ( ( $offset > 0 || $open > $minutes ) && ( null === $next || $open < dosb_minutes( $next ) ) ) {
				$next = $slot['open'];
			}
		}

		if ( null !== $next ) {
			return array(
				'is_open' => false,
				'time'    => $next,
				'in_days' => $offset,
			);
		}
	}

	return array(
		'is_open' => false,
		'time'    => null,
		'in_days' => null,
	);
}

/**
 * Fills a text template that uses %s or %1$s placeholders, as the browser
 * does (src/shared/opening-hours/status.js).
 *
 * @param string   $template Template.
 * @param string[] $values   Values.
 * @return string Text.
 */
function dosb_fill( $template, $values ) {
	return vsprintf( $template, $values );
}

/**
 * Returns the status text: a label (Open now, Closed) and a detail (closes at
 * 5:00 pm, opens tomorrow at 9:00 am).
 *
 * @param array $status  Result of dosb_get_status().
 * @param array $context Status context, from dosb_get_status_context().
 * @param array $now     Current day, minutes and date.
 * @return array `label`, `detail` and `state`.
 */
function dosb_describe_status( $status, $context, $now ) {
	$time   = $status['time'] && isset( $context['times'][ $status['time'] ] ) ? $context['times'][ $status['time'] ] : (string) $status['time'];
	$detail = '';

	if ( $context['showDetail'] && '' !== $time ) {
		if ( $status['is_open'] ) {
			$detail = dosb_fill( $context['templates']['closes'], array( $time ) );
		} elseif ( 0 === $status['in_days'] ) {
			$detail = dosb_fill( $context['templates']['opensToday'], array( $time ) );
		} elseif ( 1 === $status['in_days'] ) {
			$detail = dosb_fill( $context['templates']['opensTomorrow'], array( $time ) );
		} else {
			$detail = dosb_fill( $context['templates']['opensOn'], array( $context['weekdays'][ ( $now['day'] + $status['in_days'] ) % 7 ], $time ) );
		}
	}

	$text = array(
		'label'  => $status['is_open'] ? $context['labels']['open'] : $context['labels']['closed'],
		'detail' => $detail,
		'state'  => $status['is_open'] ? 'open' : 'closed',
	);

	/**
	 * Filters the status text.
	 *
	 * Other code can change the label, the detail or the state, which the
	 * styles use.
	 *
	 * @param array $text    `label`, `detail` and `state`.
	 * @param array $status  `is_open`, `time` and `in_days`.
	 * @param array $context Status context.
	 * @param array $now     Current day, minutes and date.
	 */
	return apply_filters( 'dosb_status_text', $text, $status, $context, $now );
}

/**
 * Returns the time zone the browser uses to recalculate the status.
 *
 * @return array `timezone` (a name such as Europe/London, or empty) and
 *               `offset` (hours from UTC, used when there is no name).
 */
function dosb_get_time_zone_data() {
	return array(
		'timezone' => (string) get_option( 'timezone_string', '' ),
		'offset'   => (float) get_option( 'gmt_offset', 0 ),
	);
}

/**
 * Returns everything the Open Status block needs, on the server and in the
 * browser: hours, labels, text templates and formatted times.
 *
 * @param array      $attributes Open Status block attributes.
 * @param array|null $hours      Hours by day key, or null for the site's.
 * @return array Context.
 */
function dosb_get_status_context( $attributes, $hours = null ) {
	global $wp_locale;

	$hours = null === $hours ? dosb_get_hours() : $hours;
	$times = array();

	foreach ( $hours as $slots ) {
		foreach ( $slots as $slot ) {
			$times[ $slot['open'] ]  = dosb_format_time( $slot['open'] );
			$times[ $slot['close'] ] = dosb_format_time( $slot['close'] );
		}
	}

	$context = array_merge(
		dosb_get_time_zone_data(),
		array(
			'hours'      => $hours,
			'times'      => $times,
			'showDetail' => ! isset( $attributes['showDetail'] ) || (bool) $attributes['showDetail'],
			'labels'     => array(
				'open'   => ! empty( $attributes['openLabel'] ) ? $attributes['openLabel'] : __( 'Open now', 'designorbital-starter-blocks' ),
				'closed' => ! empty( $attributes['closedLabel'] ) ? $attributes['closedLabel'] : __( 'Closed', 'designorbital-starter-blocks' ),
			),
			'templates'  => array(
				/* translators: %s: closing time, such as 5:00 pm. */
				'closes'        => __( 'closes at %s', 'designorbital-starter-blocks' ),
				/* translators: %s: opening time, such as 9:00 am. */
				'opensToday'    => __( 'opens at %s', 'designorbital-starter-blocks' ),
				/* translators: %s: opening time, such as 9:00 am. */
				'opensTomorrow' => __( 'opens tomorrow at %s', 'designorbital-starter-blocks' ),
				/* translators: 1: day name, such as Monday. 2: opening time, such as 9:00 am. */
				'opensOn'       => __( 'opens %1$s at %2$s', 'designorbital-starter-blocks' ),
			),
			'weekdays'   => array_map( array( $wp_locale, 'get_weekday' ), range( 0, 6 ) ),
		)
	);

	/**
	 * Filters the Open Status context, used on the server and in the browser.
	 *
	 * Other code can add data that its own status rules need.
	 *
	 * @param array $context    Context.
	 * @param array $attributes Block attributes.
	 */
	return apply_filters( 'dosb_status_context', $context, $attributes );
}

/**
 * Returns a colour for CSS from a palette slug or a custom colour, as core's
 * colour attributes store them.
 *
 * @param string $slug   Palette colour slug.
 * @param string $custom Custom colour: hex, rgb() or rgba().
 * @return string CSS colour, or '' when there is none or it is not safe.
 */
function dosb_color_value( $slug, $custom ) {
	if ( is_string( $slug ) && '' !== $slug ) {
		return 'var(--wp--preset--color--' . _wp_to_kebab_case( $slug ) . ')';
	}

	if ( ! is_string( $custom ) ) {
		return '';
	}

	if ( preg_match( '/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i', $custom ) ) {
		return $custom;
	}

	// rgb() and rgba() as hex: core's style filter drops CSS functions.
	if ( preg_match( '/^rgba?\(\s*(\d{1,3})[\s,]+(\d{1,3})[\s,]+(\d{1,3})(?:[\s,\/]+([\d.]+)(%?))?\s*\)$/i', $custom, $parts ) ) {
		$alpha = isset( $parts[4] ) ? (float) $parts[4] / ( '%' === $parts[5] ? 100 : 1 ) : 1;

		return sprintf(
			'#%02x%02x%02x%s',
			min( 255, (int) $parts[1] ),
			min( 255, (int) $parts[2] ),
			min( 255, (int) $parts[3] ),
			$alpha < 1 ? sprintf( '%02x', (int) round( max( 0, $alpha ) * 255 ) ) : ''
		);
	}

	return '';
}

/**
 * Returns the Open Status colours as custom properties.
 *
 * @param array $attributes Open Status attributes.
 * @return string CSS declarations, or ''.
 */
function dosb_get_status_style( $attributes ) {
	/**
	 * Filters the colour settings of Open Status.
	 *
	 * @param string[] $colors Attribute name => custom property.
	 */
	$colors = apply_filters(
		'dosb_status_colors',
		array(
			'openColor'   => '--dosb-hours-open',
			'closedColor' => '--dosb-hours-closed',
		)
	);
	$style  = '';

	foreach ( $colors as $name => $property ) {
		$color = dosb_get_css_color( $attributes[ $name ] ?? '' );

		if ( '' !== $color ) {
			$style .= $property . ':' . $color . ';';
		}
	}

	return $style;
}

/**
 * Returns the marker before the Open Status text.
 *
 * @param array $attributes Open Status attributes.
 * @return string HTML, or ''.
 */
function dosb_get_status_marker( $attributes ) {
	$marker = $attributes['marker'] ?? 'none';
	$html   = 'dot' === $marker ? '<span class="dosb-hours-open-status__marker is-dot" aria-hidden="true"></span>' : '';

	/**
	 * Filters the marker, so other code can add its own.
	 *
	 * @param string $html   Marker HTML, or ''.
	 * @param string $marker Saved marker.
	 */
	return apply_filters( 'dosb_status_marker', $html, $marker );
}
