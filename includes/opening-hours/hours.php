<?php
/**
 * The site's opening hours: one site setting that every block reads.
 *
 * Stored in the `dooh_hours` option as one list of time slots per day:
 *
 *     array(
 *         'mon' => array( array( 'open' => '09:00', 'close' => '17:00' ) ),
 *         'sun' => array(),   // Closed all day.
 *     )
 *
 * A day may have several slots (a lunch break). A closing time at or before
 * the opening time means the slot ends the next day (18:00 to 02:00), and
 * 00:00 to 00:00 means open all day.
 *
 * The setting is shown in the REST API (/wp/v2/settings), so the editor saves
 * it the way core's Site Title block saves the site title. The time zone, time
 * format and first day of the week are WordPress's own (Settings → General).
 *
 * @package DesignOrbitalStarterBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Most time slots one day can have.
 */
define( 'DOSB_MAX_SLOTS', 4 );

/**
 * Returns the day keys, Sunday first like PHP's and JavaScript's day numbers.
 *
 * @return string[] Day keys.
 */
function dosb_get_day_keys() {
	return array( 'sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat' );
}

/**
 * Returns the hours a new site starts with: weekdays 09:00 to 17:00.
 *
 * @return array Hours by day key.
 */
function dosb_get_default_hours() {
	$hours = array();

	foreach ( dosb_get_day_keys() as $day ) {
		$hours[ $day ] = in_array( $day, array( 'sat', 'sun' ), true )
			? array()
			: array(
				array(
					'open'  => '09:00',
					'close' => '17:00',
				),
			);
	}

	return $hours;
}

/**
 * Returns the JSON schema of the hours, used by the REST API to check them.
 *
 * @return array Schema.
 */
function dosb_get_hours_schema() {
	$time = array(
		'type'    => 'string',
		'pattern' => '^([01][0-9]|2[0-3]):[0-5][0-9]$',
	);

	$slots = array(
		'type'     => 'array',
		'maxItems' => DOSB_MAX_SLOTS,
		'items'    => array(
			'type'                 => 'object',
			'properties'           => array(
				'open'  => $time,
				'close' => $time,
			),
			'required'             => array( 'open', 'close' ),
			'additionalProperties' => false,
		),
	);

	return array(
		'type'                 => 'object',
		'properties'           => array_fill_keys( dosb_get_day_keys(), $slots ),
		'additionalProperties' => false,
	);
}

/**
 * Cleans saved hours: every day present, only valid slots, at most
 * DOSB_MAX_SLOTS per day.
 *
 * @param mixed $value Hours to clean.
 * @return array Hours by day key.
 */
function dosb_sanitize_hours( $value ) {
	$value = is_array( $value ) ? $value : array();
	$clean = array();

	foreach ( dosb_get_day_keys() as $day ) {
		$clean[ $day ] = array();
		$slots         = isset( $value[ $day ] ) && is_array( $value[ $day ] ) ? $value[ $day ] : array();

		foreach ( $slots as $slot ) {
			if (
				is_array( $slot ) &&
				isset( $slot['open'], $slot['close'] ) &&
				dosb_is_time( $slot['open'] ) &&
				dosb_is_time( $slot['close'] )
			) {
				$clean[ $day ][] = array(
					'open'  => $slot['open'],
					'close' => $slot['close'],
				);
			}
		}

		$clean[ $day ] = array_slice( $clean[ $day ], 0, DOSB_MAX_SLOTS );
	}

	return $clean;
}

/**
 * Whether a value is a 24-hour time such as 09:30.
 *
 * @param mixed $value Value to check.
 * @return bool Whether it is a valid time.
 */
function dosb_is_time( $value ) {
	return is_string( $value ) && 1 === preg_match( '/^([01][0-9]|2[0-3]):[0-5][0-9]$/', $value );
}

/**
 * Registers the hours setting, also for the REST API.
 *
 * Saving it needs `manage_options`, as for every site setting.
 */
function dosb_register_hours_setting() {
	register_setting(
		'dosb_hours',
		'dooh_hours',
		array(
			'type'              => 'object',
			'label'             => __( 'Opening hours', 'designorbital-starter-blocks' ),
			'description'       => __( 'Opening hours of the business, shown by the Opening Hours blocks.', 'designorbital-starter-blocks' ),
			'sanitize_callback' => 'dosb_sanitize_hours',
			'default'           => dosb_get_default_hours(),
			'show_in_rest'      => array( 'schema' => dosb_get_hours_schema() ),
		)
	);
}
add_action( 'init', 'dosb_register_hours_setting' );
add_action( 'rest_api_init', 'dosb_register_hours_setting' );

/**
 * Returns the site's opening hours.
 *
 * @return array Hours by day key.
 */
function dosb_get_hours() {
	return dosb_sanitize_hours( get_option( 'dooh_hours', dosb_get_default_hours() ) );
}

/**
 * Returns the hours a block shows: its own, or the site's.
 *
 * @param mixed $source    Saved source: `site` or `block`.
 * @param mixed $own_hours Saved hours of the block.
 * @return array Hours by day key.
 */
function dosb_get_block_hours( $source, $own_hours ) {
	return 'block' === $source && is_array( $own_hours ) ? dosb_sanitize_hours( $own_hours ) : dosb_get_hours();
}

/**
 * Returns the hours of the Opening Hours block around a block.
 *
 * @param array $context Block context.
 * @return array Hours by day key.
 */
function dosb_get_context_hours( $context ) {
	return dosb_get_block_hours( $context['dosb/hoursSource'] ?? 'site', $context['dosb/ownHours'] ?? null );
}
