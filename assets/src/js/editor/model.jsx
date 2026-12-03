/**
 * Template library modal for the Elementor editor.
 *
 * Opened by window.etiOpenModal() (the library button in the editor's
 * "Add section" area). Lists templates from the plugin's REST route, filters
 * them by type, category and search, previews one at three widths, and
 * imports through the eae_insert_template AJAX action.
 */

/**
 * WordPress dependencies
 */
import {
	createRoot,
	useEffect,
	useState,
	useCallback,
	useMemo,
	useRef,
} from '@wordpress/element';
import apiFetch from '@wordpress/api-fetch';
import { __, _n, sprintf } from '@wordpress/i18n';
import classNames from 'classnames';
import { Modal, Button, Spinner, SearchControl } from '@wordpress/components';

/**
 * External dependencies
 */
import InfiniteScroll from 'react-infinite-scroll-component';
import {
	FiChevronLeft,
	FiDownload,
	FiX,
	FiRefreshCw,
	FiLayout,
	FiBox,
	FiMonitor,
	FiTablet,
	FiSmartphone,
	FiInbox,
} from 'react-icons/fi';

/**
 * Internal dependencies
 */
import TemplateCard from '../components/TemplateCard';
import logo from '../../images/logo.png';

const ITEMS_PER_LOAD = 12;
const SCROLL_ID = 'eae-library-scroll';

const TYPES = [
	{
		slug: 'section',
		label: __('Blocks', 'elementify-addons-for-elementor'),
		icon: FiBox,
	},
	{
		slug: 'page',
		label: __('Pages', 'elementify-addons-for-elementor'),
		icon: FiLayout,
	},
];

const VIEWPORTS = [
	{
		slug: 'desktop',
		label: __('Desktop', 'elementify-addons-for-elementor'),
		icon: FiMonitor,
		width: '100%',
	},
	{
		slug: 'tablet',
		label: __('Tablet', 'elementify-addons-for-elementor'),
		icon: FiTablet,
		width: '768px',
	},
	{
		slug: 'mobile',
		label: __('Mobile', 'elementify-addons-for-elementor'),
		icon: FiSmartphone,
		width: '375px',
	},
];

let modalRoot = null;

const toLabel = (slug) =>
	String(slug)
		.split('-')
		.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
		.join(' ');

const matchesSearch = (template, term) =>
	template.title?.toLowerCase().includes(term) ||
	template.description?.toLowerCase().includes(term) ||
	template.tags?.some((tag) => String(tag).toLowerCase().includes(term)) ||
	template.keywords?.some((word) =>
		String(word).toLowerCase().includes(term)
	);

/**
 * Placeholder cards while the list loads.
 *
 * @param {Object} props
 * @param {string} props.type Template type, for the thumbnail shape.
 */
const SkeletonGrid = ({ type }) => (
	<div className="eae-lib-grid" aria-hidden="true">
		{Array.from({ length: 6 }, (_, i) => (
			<div key={i} className={`eae-lib-card is-skeleton is-${type}`}>
				<div className="eae-lib-card__media" />
				<div className="eae-lib-card__body">
					<span className="eae-lib-skeleton-line" />
					<span className="eae-lib-skeleton-line is-short" />
				</div>
			</div>
		))}
	</div>
);

const TemplateImporter = ({ isOpen = true, onClose }) => {
	const [templates, setTemplates] = useState([]);
	const [typeTags, setTypeTags] = useState({});
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);
	const [selectedType, setSelectedType] = useState('section');
	const [selectedCategory, setSelectedCategory] = useState('all');
	const [searchTerm, setSearchTerm] = useState('');
	const [shown, setShown] = useState(ITEMS_PER_LOAD);
	const [importingId, setImportingId] = useState(null);
	const [previewTemplate, setPreviewTemplate] = useState(null);
	const [previewLoading, setPreviewLoading] = useState(false);
	const [viewport, setViewport] = useState('desktop');
	const scrollRef = useRef(null);

	const fetchData = useCallback(async (forceUpdate = false) => {
		setLoading(true);
		setError(null);
		try {
			const response = await apiFetch({
				path: `/elementify-addons-for-elementor/v1/templates${forceUpdate ? '?force_update=true' : ''}`,
				method: 'GET',
			});
			if (!response?.success || !Array.isArray(response.data)) {
				throw new Error(
					__(
						'Failed to load templates.',
						'elementify-addons-for-elementor'
					)
				);
			}
			setTemplates(response.data);
			setTypeTags(response.type_tags || {});
		} catch (err) {
			// eslint-disable-next-line no-console -- Keep the cause in the console; the modal shows a friendly message.
			console.error('Error fetching templates:', err);
			setError(
				err.message ||
					__(
						'Failed to load templates. Please try again.',
						'elementify-addons-for-elementor'
					)
			);
			setTemplates([]);
		} finally {
			setLoading(false);
		}
	}, []);

	// One request when the modal opens; switching type filters what is loaded.
	useEffect(() => {
		if (isOpen) {
			fetchData();
		}
	}, [isOpen, fetchData]);

	const ofType = useMemo(
		() => templates.filter((t) => t.type === selectedType),
		[templates, selectedType]
	);

	// Categories for this type, with counts; empty ones are left out.
	const categories = useMemo(() => {
		const slugs = new Set(typeTags[selectedType] || []);
		ofType.forEach((t) => (t.tags || []).forEach((tag) => slugs.add(tag)));
		return Array.from(slugs)
			.map((slug) => ({
				slug,
				name: toLabel(slug),
				count: ofType.filter((t) => t.tags?.includes(slug)).length,
			}))
			.filter((cat) => cat.count > 0)
			.sort((a, b) => a.name.localeCompare(b.name));
	}, [typeTags, selectedType, ofType]);

	const filtered = useMemo(() => {
		const term = searchTerm.toLowerCase().trim();
		return ofType.filter(
			(t) =>
				(selectedCategory === 'all' ||
					t.tags?.includes(selectedCategory)) &&
				(!term || matchesSearch(t, term))
		);
	}, [ofType, selectedCategory, searchTerm]);

	// Back to the first batch and the top whenever the list changes.
	useEffect(() => {
		setShown(ITEMS_PER_LOAD);
		if (scrollRef.current) {
			scrollRef.current.scrollTop = 0;
		}
	}, [filtered]);

	const visible = filtered.slice(0, shown);

	const changeType = (type) => {
		setSelectedType(type);
		setSelectedCategory('all');
	};

	const clearFilters = () => {
		setSearchTerm('');
		setSelectedCategory('all');
	};

	const importTemplate = useCallback(
		async (template) => {
			if (!template?.id) {
				setError(
					__(
						'Invalid template selected.',
						'elementify-addons-for-elementor'
					)
				);
				return;
			}
			setImportingId(template.id);
			setError(null);

			try {
				const editor = window.elementor;
				if (!editor) {
					throw new Error(
						__(
							'Elementor editor is not available.',
							'elementify-addons-for-elementor'
						)
					);
				}
				const postId =
					editor.documents?.getCurrent()?.config?.id ||
					editor.config?.document?.id ||
					0;

				const response = await fetch(
					window.etiSettings?.ajaxUrl || window.ajaxurl,
					{
						method: 'POST',
						credentials: 'same-origin',
						headers: {
							'Content-Type': 'application/x-www-form-urlencoded',
						},
						body: new URLSearchParams({
							action: 'eae_insert_template',
							nonce: window.etiSettings?.nonce || '',
							template_id: template.id,
							options: JSON.stringify({
								editor_post_id: postId,
								data: {
									edit_mode: true,
									display: true,
									template_id: template.id,
								},
							}),
						}),
					}
				);
				const data = await response.json().catch(() => null);

				if (!data?.success) {
					// wp_send_json_error() puts the message under data.
					throw new Error(
						data?.data?.message ||
							__(
								'Template import failed.',
								'elementify-addons-for-elementor'
							)
					);
				}

				const elements =
					typeof data.data?.elements === 'string'
						? JSON.parse(data.data.elements)
						: data.data?.elements;
				const container = editor.getPreviewContainer?.();

				if (container && Array.isArray(elements)) {
					elements.forEach((model) => {
						window.$e.run('document/elements/create', {
							container,
							model,
							options: { at: container.children.length },
						});
					});
				}

				editor.notifications?.showToast({
					message:
						data.data?.message ||
						__(
							'Template imported.',
							'elementify-addons-for-elementor'
						),
					type: 'success',
				});
				onClose();
			} catch (err) {
				// eslint-disable-next-line no-console -- Keep the cause in the console; the modal shows a friendly message.
				console.error('Error importing template:', err);
				setError(
					err.message ||
						__(
							'Error importing template. Please try again.',
							'elementify-addons-for-elementor'
						)
				);
			} finally {
				setImportingId(null);
			}
		},
		[onClose]
	);

	const openPreview = useCallback((template) => {
		if (!template?.url) {
			window.elementor?.notifications?.showToast({
				message: __(
					'Preview not available.',
					'elementify-addons-for-elementor'
				),
				type: 'warning',
			});
			return;
		}
		setViewport('desktop');
		setPreviewLoading(true);
		setPreviewTemplate(template);
	}, []);

	const closePreview = useCallback(() => {
		setPreviewTemplate(null);
		setPreviewLoading(false);
	}, []);

	// Escape in the preview goes back to the list; in the list it closes.
	const onKeyDown = (event) => {
		if (event.key === 'Escape' && previewTemplate) {
			event.stopPropagation();
			closePreview();
		}
	};

	const isPreview = !!previewTemplate;
	const typeLabel = TYPES.find((t) => t.slug === selectedType)?.label;

	const header = (
		<header className="eae-lib-header">
			<div className="eae-lib-header__start">
				{isPreview ? (
					<>
						<Button
							className="eae-lib-back"
							icon={<FiChevronLeft />}
							onClick={closePreview}
						>
							{__(
								'Back to Library',
								'elementify-addons-for-elementor'
							)}
						</Button>
						<h2 className="eae-lib-header__title is-preview">
							{previewTemplate.title}
						</h2>
					</>
				) : (
					<>
						<img src={logo} alt="" className="eae-lib-logo" />
						<h2 className="eae-lib-header__title">
							{__(
								'Template Library',
								'elementify-addons-for-elementor'
							)}
						</h2>
					</>
				)}
			</div>

			<div className="eae-lib-header__center">
				<div
					className="eae-lib-segmented"
					role="group"
					aria-label={
						isPreview
							? __(
									'Preview width',
									'elementify-addons-for-elementor'
								)
							: __(
									'Template type',
									'elementify-addons-for-elementor'
								)
					}
				>
					{(isPreview ? VIEWPORTS : TYPES).map((item) => {
						const ItemIcon = item.icon;
						const active = isPreview
							? viewport === item.slug
							: selectedType === item.slug;
						return (
							<button
								key={item.slug}
								type="button"
								className={classNames(
									'eae-lib-segmented__btn',
									{
										'is-active': active,
									}
								)}
								aria-pressed={active}
								aria-label={isPreview ? item.label : undefined}
								title={isPreview ? item.label : undefined}
								onClick={() =>
									isPreview
										? setViewport(item.slug)
										: changeType(item.slug)
								}
							>
								<ItemIcon aria-hidden="true" />
								{!isPreview && <span>{item.label}</span>}
							</button>
						);
					})}
				</div>
			</div>

			<div className="eae-lib-header__end">
				{isPreview ? (
					<Button
						variant="primary"
						className="eae-lib-import"
						icon={importingId ? <Spinner /> : <FiDownload />}
						onClick={() => importTemplate(previewTemplate)}
						disabled={!!importingId}
						isBusy={!!importingId}
					>
						{importingId
							? __(
									'Importing…',
									'elementify-addons-for-elementor'
								)
							: __('Import', 'elementify-addons-for-elementor')}
					</Button>
				) : (
					<Button
						className="eae-lib-icon-btn"
						icon={<FiRefreshCw />}
						label={__(
							'Refresh library',
							'elementify-addons-for-elementor'
						)}
						onClick={() => fetchData(true)}
						disabled={loading}
					/>
				)}
				<Button
					className="eae-lib-icon-btn"
					icon={<FiX />}
					label={__('Close', 'elementify-addons-for-elementor')}
					onClick={onClose}
				/>
			</div>
		</header>
	);

	const errorNotice = error && (
		<div className="eae-lib-error" role="alert">
			<span>{error}</span>
			<Button
				className="eae-lib-icon-btn"
				icon={<FiX />}
				label={__('Dismiss', 'elementify-addons-for-elementor')}
				onClick={() => setError(null)}
			/>
		</div>
	);

	const preview = isPreview && (
		<div className="eae-lib-preview">
			{errorNotice}
			<div className="eae-lib-preview__stage">
				{previewLoading && (
					<div className="eae-lib-preview__loading">
						<Spinner />
						<span>
							{__(
								'Loading preview…',
								'elementify-addons-for-elementor'
							)}
						</span>
					</div>
				)}
				<iframe
					className="eae-lib-preview__frame"
					style={{
						width: VIEWPORTS.find((v) => v.slug === viewport)
							?.width,
					}}
					src={previewTemplate.url}
					title={sprintf(
						/* translators: %s: template name. */
						__('Preview: %s', 'elementify-addons-for-elementor'),
						previewTemplate.title
					)}
					onLoad={() => setPreviewLoading(false)}
				/>
			</div>
		</div>
	);

	let results;
	if (loading) {
		results = <SkeletonGrid type={selectedType} />;
	} else if (!filtered.length) {
		const filteredOut = searchTerm || selectedCategory !== 'all';
		results = (
			<div className="eae-lib-empty">
				<FiInbox aria-hidden="true" />
				<p>
					{filteredOut
						? __(
								'No templates match your search.',
								'elementify-addons-for-elementor'
							)
						: __(
								'No templates available yet.',
								'elementify-addons-for-elementor'
							)}
				</p>
				{filteredOut && (
					<Button variant="secondary" onClick={clearFilters}>
						{__('Clear filters', 'elementify-addons-for-elementor')}
					</Button>
				)}
			</div>
		);
	} else {
		results = (
			<InfiniteScroll
				dataLength={visible.length}
				next={() => setShown((n) => n + ITEMS_PER_LOAD)}
				hasMore={visible.length < filtered.length}
				loader={
					<div className="eae-lib-more">
						<Spinner />
					</div>
				}
				scrollableTarget={SCROLL_ID}
				style={{ overflow: 'visible' }}
			>
				<div className="eae-lib-grid">
					{visible.map((template) => (
						<TemplateCard
							key={template.id}
							template={template}
							onImport={importTemplate}
							onPreview={openPreview}
							importingId={importingId}
							isImporting={!!importingId}
						/>
					))}
				</div>
			</InfiniteScroll>
		);
	}

	const library = !isPreview && (
		<div className="eae-lib-body">
			<nav
				className="eae-lib-sidebar"
				aria-label={__('Categories', 'elementify-addons-for-elementor')}
			>
				<p className="eae-lib-sidebar__heading">
					{__('Categories', 'elementify-addons-for-elementor')}
				</p>
				<ul>
					{[
						{
							slug: 'all',
							name: sprintf(
								/* translators: %s: "Blocks" or "Pages". */
								__('All %s', 'elementify-addons-for-elementor'),
								typeLabel
							),
							count: ofType.length,
						},
						...categories,
					].map((cat) => (
						<li key={cat.slug}>
							<button
								type="button"
								className={classNames('eae-lib-cat', {
									'is-active': selectedCategory === cat.slug,
								})}
								aria-pressed={selectedCategory === cat.slug}
								onClick={() => setSelectedCategory(cat.slug)}
								disabled={loading}
							>
								<span>{cat.name}</span>
								<span className="eae-lib-cat__count">
									{loading ? '' : cat.count}
								</span>
							</button>
						</li>
					))}
				</ul>
			</nav>

			<section className="eae-lib-main">
				<div className="eae-lib-toolbar">
					<SearchControl
						__nextHasNoMarginBottom
						className="eae-lib-search"
						value={searchTerm}
						onChange={(value) => setSearchTerm(value || '')}
						placeholder={__(
							'Search templates…',
							'elementify-addons-for-elementor'
						)}
						label={__(
							'Search templates',
							'elementify-addons-for-elementor'
						)}
					/>
					<span className="eae-lib-count" aria-live="polite">
						{!loading &&
							sprintf(
								/* translators: %d: number of templates. */
								_n(
									'%d template',
									'%d templates',
									filtered.length,
									'elementify-addons-for-elementor'
								),
								filtered.length
							)}
					</span>
				</div>
				{errorNotice}
				<div
					className={`eae-lib-scroll eae-type-${selectedType}`}
					id={SCROLL_ID}
					ref={scrollRef}
				>
					{results}
				</div>
			</section>
		</div>
	);

	if (!isOpen) {
		return null;
	}

	return (
		<Modal
			title={__('Template Library', 'elementify-addons-for-elementor')}
			__experimentalHideHeader
			onRequestClose={onClose}
			className={classNames('eae-template-modal', {
				'is-previewing': isPreview,
			})}
			overlayClassName="eae-template-modal-overlay"
			shouldCloseOnClickOutside={!isPreview}
			shouldCloseOnEsc={!isPreview}
		>
			{/* eslint-disable-next-line jsx-a11y/no-static-element-interactions -- Escape handling for the dialog's contents. */}
			<div className="eae-lib" onKeyDown={onKeyDown}>
				{header}
				{preview}
				{library}
			</div>
		</Modal>
	);
};

export function closeTemplateImporter() {
	if (modalRoot) {
		modalRoot.unmount();
		modalRoot = null;
	}
	document.getElementById('eae-modal-root')?.remove();
}

export function openTemplateImporter() {
	closeTemplateImporter();

	const container = document.createElement('div');
	container.id = 'eae-modal-root';
	document.body.appendChild(container);

	modalRoot = createRoot(container);
	modalRoot.render(<TemplateImporter onClose={closeTemplateImporter} />);
}

// Public globals (used by the editor button and by add-ons).
if (typeof window !== 'undefined') {
	window.etiOpenModal = openTemplateImporter;
	window.etiCloseModal = closeTemplateImporter;
}

export default TemplateImporter;
