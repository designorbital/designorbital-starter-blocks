/**
 * WordPress Dependencies
 */
import {
	AlignmentControl,
	BlockControls,
	RichText,
	useBlockEditingMode,
	useBlockProps,
} from '@wordpress/block-editor';
import { useEffect, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import clsx from 'clsx';

/**
 * Internal Dependencies
 */
import Inspector from './inspector';
import ProgressBar from './progress-bar';
import {
	getProgressBarClasses,
	getProgressBarStyle,
	getTitleTag,
	stripTags,
} from './utils';

/**
 * ProgressBarEdit
 * @param {Object} props
 */
const ProgressBarEdit = ( props ) => {
	// Props
	const { attributes, setAttributes } = props;

	// Attributes
	const { textAlign, progressBarTitle, progressBarTitleTag } = attributes;

	// Editor only, never saved. Off: the bar shows its value, still. On:
	// the fill starts empty and fills, as it does when scrolled into view.
	const [ isPreviewing, setIsPreviewing ] = useState( false );
	const [ isFilled, setIsFilled ] = useState( false );

	useEffect( () => {
		setIsFilled( false );

		if ( ! isPreviewing ) {
			return;
		}

		const timer = setTimeout( () => setIsFilled( true ), 60 );

		return () => clearTimeout( timer );
	}, [ isPreviewing ] );

	const blockProps = useBlockProps( {
		className: clsx( getProgressBarClasses( attributes ), {
			'dosb-progress-bar-animate': isPreviewing,
			'is-visible': isPreviewing && isFilled,
		} ),
		style: getProgressBarStyle( attributes ),
	} );

	// Editing Mode
	const blockEditingMode = useBlockEditingMode();

	// Title
	const title = (
		<RichText
			identifier="progressBarTitle"
			tagName={ getTitleTag( progressBarTitleTag ) }
			className="dosb-progress-bar-title"
			value={ progressBarTitle }
			onChange={ ( value ) =>
				setAttributes( { progressBarTitle: value } )
			}
			placeholder={ __( 'Add title…', 'designorbital-starter-blocks' ) }
			allowedFormats={ [ 'core/bold', 'core/italic' ] }
		/>
	);

	// Interface
	return (
		<>
			<Inspector
				attributes={ attributes }
				setAttributes={ setAttributes }
				isPreviewing={ isPreviewing }
				onPreview={ setIsPreviewing }
			/>
			{ blockEditingMode === 'default' && (
				<BlockControls group="block">
					<AlignmentControl
						value={ textAlign }
						onChange={ ( nextAlign ) =>
							setAttributes( { textAlign: nextAlign } )
						}
					/>
				</BlockControls>
			) }
			<div { ...blockProps }>
				<ProgressBar
					attributes={ attributes }
					title={ title }
					label={ stripTags( progressBarTitle ) }
				/>
			</div>
		</>
	);
};

/**
 * Export
 */
export default ProgressBarEdit;
