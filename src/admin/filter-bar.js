/**
 * WordPress dependencies
 */
import { Button, SearchControl } from '@wordpress/components';

/**
 * The element ID of a section the filter bar can jump to.
 *
 * @param {string} name Section name.
 * @return {string} Element ID.
 */
export const sectionId = ( name ) =>
	`dosb-group-${ name.toLowerCase().replace( /\W+/g, '-' ) }`;

const scrollToSection = ( name ) =>
	document
		.getElementById( sectionId( name ) )
		?.scrollIntoView( { behavior: 'smooth', block: 'start' } );

/**
 * Search field and jump buttons at the top of an admin screen.
 *
 * @param {Object}                  props          Props.
 * @param {string}                  props.label    Search field label.
 * @param {string}                  props.search   Search text.
 * @param {(value: string) => void} props.onSearch Called when the text changes.
 * @param {string[]}                props.sections Names of the visible sections.
 */
export default function FilterBar( { label, search, onSearch, sections } ) {
	return (
		<div className="dosb-filter">
			<SearchControl
				__nextHasNoMarginBottom
				label={ label }
				value={ search }
				onChange={ onSearch }
			/>
			<div className="dosb-filter__groups">
				{ sections.map( ( name ) => (
					<Button
						key={ name }
						variant="secondary"
						size="compact"
						onClick={ () => scrollToSection( name ) }
					>
						{ name }
					</Button>
				) ) }
			</div>
		</div>
	);
}
