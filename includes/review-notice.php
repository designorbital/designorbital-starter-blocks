<?php
/**
 * Asks administrators, now and then, for a review on WordPress.org.
 *
 * The notice first shows two weeks after the plugin is first seen on the site,
 * on the Dashboard, the Plugins screen and the plugin's own page. "Remind me
 * later" brings it back twice at most; every other button, and the close
 * button, ends it for good. Nothing is sent anywhere.
 *
 * @package DesignOrbitalStarterBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'DOSB_REVIEW_URL', 'https://wordpress.org/support/plugin/designorbital-starter-blocks/reviews/#new-post' );
define( 'DOSB_REVIEW_FIRST_DELAY', 14 * DAY_IN_SECONDS );
define( 'DOSB_REVIEW_LATER_DELAY', 30 * DAY_IN_SECONDS );
define( 'DOSB_REVIEW_MAX_REMINDERS', 2 );

/**
 * Returns when the notice is due. Starts the two weeks on the first call.
 *
 * @return array `done` (bool), `due` (timestamp) and `reminders` (times put off).
 */
function dosb_get_review_state() {
	$state = get_option( 'dosb_review_notice' );

	if ( ! is_array( $state ) ) {
		$state = array( 'due' => time() + DOSB_REVIEW_FIRST_DELAY );
		update_option( 'dosb_review_notice', $state, false );
	}

	return wp_parse_args(
		$state,
		array(
			'done'      => false,
			'due'       => 0,
			'reminders' => 0,
		)
	);
}

/**
 * Shows the notice when it is due.
 */
function dosb_show_review_notice() {
	$screen  = get_current_screen();
	$screens = array( 'dashboard', 'plugins', 'toplevel_page_designorbital-starter-blocks' );

	if ( ! $screen || ! in_array( $screen->id, $screens, true ) || ! current_user_can( 'manage_options' ) ) {
		return;
	}

	$state = dosb_get_review_state();

	if ( $state['done'] || time() < $state['due'] ) {
		return;
	}

	// DesignOrbital plugins share this action, so only one of them asks at a time.
	if ( did_action( 'designorbital_review_notice' ) ) {
		return;
	}

	/**
	 * Fires when a DesignOrbital plugin shows its review notice.
	 */
	do_action( 'designorbital_review_notice' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- Shared by all DesignOrbital plugins on purpose.

	dosb_enqueue_review_assets();
	?>
	<div class="notice is-dismissible dosb-review-notice" data-nonce="<?php echo esc_attr( wp_create_nonce( 'dosb_review_notice' ) ); ?>">
		<img src="<?php echo esc_url( plugin_dir_url( DOSB_FILE ) . 'build/images/logo.webp' ); ?>" alt="" width="48" height="48">
		<div>
			<p class="dosb-review-notice__title"><strong><?php esc_html_e( 'Enjoying DesignOrbital Starter Blocks?', 'designorbital-starter-blocks' ); ?></strong></p>
			<p><?php esc_html_e( 'Thank you for building with our blocks! Would you take a minute to write an honest review on WordPress.org? It helps other people find the plugin and helps us make it better.', 'designorbital-starter-blocks' ); ?></p>
			<p class="dosb-review-notice__actions">
				<a class="button button-primary" href="<?php echo esc_url( DOSB_REVIEW_URL ); ?>" target="_blank" rel="noopener noreferrer" data-answer="done">
					<?php esc_html_e( 'Write a review', 'designorbital-starter-blocks' ); ?>
					<span class="screen-reader-text"><?php esc_html_e( '(opens in a new tab)', 'designorbital-starter-blocks' ); ?></span>
				</a>
				<?php if ( $state['reminders'] < DOSB_REVIEW_MAX_REMINDERS ) : ?>
					<button type="button" class="button" data-answer="later"><?php esc_html_e( 'Remind me later', 'designorbital-starter-blocks' ); ?></button>
				<?php endif; ?>
				<button type="button" class="button-link" data-answer="done"><?php esc_html_e( 'I already did', 'designorbital-starter-blocks' ); ?></button>
			</p>
		</div>
	</div>
	<?php
}
add_action( 'admin_notices', 'dosb_show_review_notice' );

/**
 * Adds the notice's few styles and its script, only where the notice shows.
 */
function dosb_enqueue_review_assets() {
	$handle = 'dosb-review-notice';

	// The page's head is already printed, so WordPress prints these in the footer.
	wp_register_style( $handle, false, array(), DOSB_VERSION );
	wp_enqueue_style( $handle );
	wp_add_inline_style(
		$handle,
		'.dosb-review-notice{display:flex;gap:16px;align-items:flex-start;padding-top:12px;padding-bottom:12px;border-left-color:var(--wp-admin-theme-color,#2271b1)}
		.dosb-review-notice[hidden]{display:none}
		.dosb-review-notice img{flex:none}
		.dosb-review-notice p{margin:0 0 8px;padding:0}
		.dosb-review-notice .dosb-review-notice__title{font-size:14px}
		.dosb-review-notice .dosb-review-notice__actions{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;margin:12px 0 0}
		.dosb-admin-page .dosb-review-notice{margin:16px}'
	);

	wp_register_script( $handle, false, array(), DOSB_VERSION, true );
	wp_enqueue_script( $handle );
	wp_add_inline_script(
		$handle,
		"( function () {
			const notice = document.querySelector( '.dosb-review-notice' );
			if ( ! notice ) {
				return;
			}
			notice.addEventListener( 'click', function ( event ) {
				const button = event.target.closest( '[data-answer], .notice-dismiss' );
				if ( ! button ) {
					return;
				}
				const body = new FormData();
				body.append( 'action', 'dosb_review_notice' );
				body.append( 'nonce', notice.dataset.nonce );
				body.append( 'answer', button.dataset.answer || 'done' );
				window.fetch( window.ajaxurl, { method: 'POST', body: body, keepalive: true } );
				// WordPress fades the notice out itself for its close button.
				if ( button.dataset.answer ) {
					notice.hidden = true;
				}
			} );
		} )();"
	);
}

/**
 * Saves the answer: ask again in a month, or never again.
 */
function dosb_save_review_answer() {
	check_ajax_referer( 'dosb_review_notice', 'nonce' );

	if ( ! current_user_can( 'manage_options' ) ) {
		wp_send_json_error( null, 403 );
	}

	$answer = isset( $_POST['answer'] ) ? sanitize_key( $_POST['answer'] ) : '';
	$state  = dosb_get_review_state();

	if ( 'later' === $answer && $state['reminders'] < DOSB_REVIEW_MAX_REMINDERS ) {
		$state['due'] = time() + DOSB_REVIEW_LATER_DELAY;
		++$state['reminders'];
	} else {
		$state['done'] = true;
	}

	update_option( 'dosb_review_notice', $state, false );
	wp_send_json_success();
}
add_action( 'wp_ajax_dosb_review_notice', 'dosb_save_review_answer' );

/**
 * Shows the review card on the plugin's Dashboard.
 *
 * @param string[] $links Card URLs.
 * @return string[] Card URLs.
 */
function dosb_add_review_card( $links ) {
	$links['review'] = DOSB_REVIEW_URL;

	return $links;
}
add_filter( 'dosb_dashboard_links', 'dosb_add_review_card' );
