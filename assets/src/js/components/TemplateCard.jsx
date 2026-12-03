/**
 * One template in the library grid: thumbnail, name, tags, and Preview and
 * Import buttons. The buttons sit over the thumbnail on hover and stay
 * reachable (and visible) for keyboard users.
 */

/**
 * WordPress dependencies
 */
import { __, sprintf } from '@wordpress/i18n';
import { Button } from '@wordpress/components';
import classNames from 'classnames';
import { FiEye, FiDownload, FiImage, FiStar } from 'react-icons/fi';

const toLabel = (slug) =>
	String(slug)
		.split('-')
		.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
		.join(' ');

const TemplateCard = ({
	template,
	onImport,
	onPreview,
	importingId,
	isImporting,
}) => {
	const { id, thumbnail, title, type, tags = [], is_pro: isPro } = template;
	const name =
		title || __('Untitled template', 'elementify-addons-for-elementor');
	const isCurrent = importingId === id;
	const isDisabled = isImporting && !isCurrent;

	return (
		<article
			className={classNames('eae-lib-card', `is-${type || 'section'}`, {
				'is-disabled': isDisabled,
				'is-importing': isCurrent,
			})}
		>
			<div className="eae-lib-card__media">
				{thumbnail ? (
					<img
						src={thumbnail}
						alt=""
						loading="lazy"
						decoding="async"
					/>
				) : (
					<span className="eae-lib-card__noimage">
						<FiImage aria-hidden="true" />
					</span>
				)}
				{isPro && (
					<span className="eae-lib-card__badge">
						<FiStar aria-hidden="true" />
						{__('Pro', 'elementify-addons-for-elementor')}
					</span>
				)}
				<div className="eae-lib-card__actions">
					<Button
						variant="secondary"
						icon={<FiEye />}
						onClick={() => onPreview(template)}
						disabled={isDisabled}
						aria-label={sprintf(
							/* translators: %s: template name. */
							__('Preview %s', 'elementify-addons-for-elementor'),
							name
						)}
					>
						{__('Preview', 'elementify-addons-for-elementor')}
					</Button>
					<Button
						variant="primary"
						icon={<FiDownload />}
						onClick={() => onImport(template)}
						isBusy={isCurrent}
						disabled={isImporting}
						aria-label={sprintf(
							/* translators: %s: template name. */
							__('Import %s', 'elementify-addons-for-elementor'),
							name
						)}
					>
						{isCurrent
							? __(
									'Importing…',
									'elementify-addons-for-elementor'
								)
							: __('Import', 'elementify-addons-for-elementor')}
					</Button>
				</div>
			</div>
			<div className="eae-lib-card__body">
				<h3 className="eae-lib-card__title">{name}</h3>
				{tags.length > 0 && (
					<p className="eae-lib-card__tags">
						{tags.map(toLabel).join(' · ')}
					</p>
				)}
			</div>
		</article>
	);
};

export default TemplateCard;
