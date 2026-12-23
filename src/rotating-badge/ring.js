/**
 * The ring of text, as SVG. Mirrors dosb_rotating_badge_ring_layout() and
 * dosb_rotating_badge_ring_svg() in includes/rotating-badge.php.
 */

const round = ( value ) => Math.round( value * 100 ) / 100;

/**
 * A circle path that starts at the top and runs clockwise.
 *
 * @param {number} center Centre, in the badge's own units.
 * @param {number} radius Radius.
 * @return {string} SVG path data.
 */
export const circlePath = ( center, radius ) =>
	`M${ round( center ) } ${ round( center - radius ) } A${ round(
		radius
	) } ${ round( radius ) } 0 1 1 ${ round( center ) } ${ round(
		center + radius
	) } A${ round( radius ) } ${ round( radius ) } 0 1 1 ${ round(
		center
	) } ${ round( center - radius ) }`;

/**
 * The ring's radius, the length of each repeat and of each gap.
 *
 * @param {Object}  ring
 * @param {number}  ring.view      Badge size in its own units.
 * @param {number}  ring.textSize  Text size in those units.
 * @param {number}  ring.repeat    How many times the text goes around.
 * @param {boolean} ring.separated Whether a separator sits between repeats.
 * @param {number}  [ring.inset]   Extra distance from the edge.
 * @return {Object} `center`, `radius`, `segment`, `gap`.
 */
export const ringLayout = ( {
	view,
	textSize,
	repeat,
	separated,
	inset = 0,
} ) => {
	const center = view / 2;
	const radius = Math.max( 4, center - textSize * 0.8 - 2 - inset );

	return {
		center,
		radius,
		segment: ( 2 * Math.PI * radius ) / Math.max( 1, repeat ),
		gap: textSize * ( separated ? 1.6 : 0.6 ),
	};
};

/**
 * One ring of text.
 *
 * @param {Object}                    props
 * @param {string}                    props.id          Unique id for the path.
 * @param {string}                    props.text        Text.
 * @param {string}                    props.separator   Separator text.
 * @param {number}                    props.repeat      Repeats.
 * @param {number}                    props.view        Badge size in its own units.
 * @param {number}                    props.textSize    Text size in those units.
 * @param {number}                    props.start       Start angle.
 * @param {number}                    [props.inset]     Extra distance from the edge.
 * @param {string}                    [props.className] Extra class.
 * @param {import('react').ReactNode} [props.mark]      Drawn in each gap instead of the separator text.
 * @param {boolean}                   [props.fit]       Whether each repeat fills its share (else it keeps its own spacing, centred).
 */
export function Ring( {
	id,
	text,
	separator,
	repeat,
	view,
	textSize,
	start,
	inset = 0,
	className,
	mark,
	fit = true,
} ) {
	const sep = ( separator ?? '' ).trim();
	const count = Math.max( 1, repeat );
	const { center, radius, segment, gap } = ringLayout( {
		view,
		textSize,
		repeat: count,
		separated: sep !== '' || !! mark,
		inset,
	} );
	const length = Math.max( 1, segment - gap );

	return (
		<span
			className={
				'dosb-rotating-badge__ring' +
				( className ? ` ${ className }` : '' )
			}
		>
			<svg
				viewBox={ `0 0 ${ round( view ) } ${ round( view ) }` }
				fontSize={ round( textSize ) }
				direction="ltr"
				aria-hidden="true"
				focusable="false"
			>
				<g
					transform={ `rotate(${ start } ${ round( center ) } ${ round( center ) })` }
				>
					<path
						id={ id }
						d={ circlePath( center, radius ) }
						fill="none"
					/>
					{ Array.from( { length: count } ).map( ( _, i ) => {
						const offset = i * segment;
						const middle = offset + segment - gap / 2;
						const angle = middle / radius - Math.PI / 2;

						return (
							<g key={ i }>
								{ fit ? (
									<text>
										<textPath
											href={ `#${ id }` }
											startOffset={ round( offset ) }
											textLength={ round( length ) }
											lengthAdjust="spacing"
										>
											{ text }
										</textPath>
									</text>
								) : (
									<text textAnchor="middle">
										<textPath
											href={ `#${ id }` }
											startOffset={ round(
												offset + length / 2
											) }
										>
											{ text }
										</textPath>
									</text>
								) }
								{ mark && (
									<g
										transform={ `translate(${ round(
											center + Math.cos( angle ) * radius
										) } ${ round(
											center + Math.sin( angle ) * radius
										) }) rotate(${ round(
											( angle * 180 ) / Math.PI + 90
										) })` }
									>
										{ mark }
									</g>
								) }
								{ ! mark && sep !== '' && (
									<text textAnchor="middle">
										<textPath
											href={ `#${ id }` }
											startOffset={ round( middle ) }
										>
											{ sep }
										</textPath>
									</text>
								) }
							</g>
						);
					} ) }
				</g>
			</svg>
		</span>
	);
}
