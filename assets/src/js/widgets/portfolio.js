/**
 * Portfolio widget (eae-portfolio).
 *
 * Filtering and Load More for both layouts. Boxes shows and hides items with a
 * class (one short CSS fade); Masonry hands the same set of visible items to
 * Isotope. The server marks the opening state, so this only keeps it in sync.
 *
 * @param {Function} $ jQuery.
 */
(function ($) {
	'use strict';

	/**
	 * Masonry gutter for the current width, matching the stylesheet's
	 * 768px / 1024px column breakpoints.
	 *
	 * @param {HTMLElement} root The .eae-portfolio element.
	 * @return {number} Gutter in px.
	 */
	const gutterFor = (root) => {
		let value = root.dataset.gutterMobile;
		if (window.matchMedia('(min-width: 1024px)').matches) {
			value = root.dataset.gutterDesktop;
		} else if (window.matchMedia('(min-width: 768px)').matches) {
			value = root.dataset.gutterTablet;
		}
		return parseInt(value, 10) || 0;
	};

	const debounce = (fn, wait) => {
		let timer;
		return (...args) => {
			clearTimeout(timer);
			timer = setTimeout(() => fn(...args), wait);
		};
	};

	const initPortfolio = ($scope) => {
		const root = $scope[0].querySelector('.eae-portfolio');
		const grid = root?.querySelector('.eae-portfolio__grid');
		if (!grid) {
			return;
		}

		const widgetId = $scope.data('id');
		const isMasonry = root.dataset.layout === 'masonry';
		const perPage = parseInt(root.dataset.perPage, 10) || 0;
		const items = Array.from(
			grid.querySelectorAll(':scope > .eae-portfolio__item')
		);
		const buttons = Array.from(
			root.querySelectorAll('.eae-portfolio-filter__button')
		);
		const moreButton = root.querySelector('.eae-portfolio__load-more');
		const status = root.querySelector('.eae-portfolio__status');

		let filter =
			buttons.find((b) => b.classList.contains('is--active'))?.dataset
				.filter || '*';
		let limit = perPage;
		let isotope = null;

		const matches = (item) => filter === '*' || item.matches(filter);

		// Show the items in the current category, up to the current limit.
		const apply = (animate) => {
			const matching = items.filter(matches);
			const visible = new Set(
				limit ? matching.slice(0, limit) : matching
			);

			items.forEach((item) => {
				const show = visible.has(item);

				// Elementor builds the lightbox slideshow from this attribute.
				item.querySelectorAll('.eae-portfolio__lightbox').forEach(
					(link) => {
						link.dataset.elementorLightboxSlideshow = show
							? widgetId
							: `${widgetId}-hidden`;
					}
				);

				if (!isMasonry) {
					const wasHidden = item.classList.contains('eae-is-hidden');
					item.classList.toggle('eae-is-hidden', !show);
					item.classList.toggle(
						'eae-is-entering',
						animate && show && wasHidden
					);
				}
			});

			if (isotope) {
				isotope.arrange({ filter: (el) => visible.has(el) });
			}

			if (moreButton) {
				moreButton.hidden = !limit || matching.length <= limit;
			}

			return { shown: visible.size, total: matching.length };
		};

		const announce = ({ shown, total }) => {
			if (status && root.dataset.status) {
				status.textContent = root.dataset.status
					.replace('{shown}', shown)
					.replace('{total}', total);
			}
		};

		root.querySelector('.eae-portfolio-filter')?.addEventListener(
			'click',
			(event) => {
				const button = event.target.closest(
					'.eae-portfolio-filter__button'
				);
				if (!button) {
					return;
				}
				event.preventDefault();
				filter = button.dataset.filter || '*';
				limit = perPage;
				buttons.forEach((b) => {
					const on = b === button;
					b.classList.toggle('is--active', on);
					b.setAttribute('aria-pressed', on ? 'true' : 'false');
				});
				announce(apply(true));
			}
		);

		moreButton?.addEventListener('click', () => {
			limit += perPage;
			announce(apply(true));
		});

		if (!isMasonry || typeof $.fn.isotope !== 'function') {
			return;
		}

		// Masonry: Isotope decides what shows, so drop the server's hidden class.
		items.forEach((item) => item.classList.remove('eae-is-hidden'));

		const $grid = $(grid);
		let gutter = gutterFor(root);
		$grid.isotope({
			itemSelector: '.eae-portfolio__item',
			percentPosition: true,
			// Filter functions get the element, not jQuery's (index, element).
			isJQueryFiltering: false,
			masonry: { columnWidth: '.eae-grid-sizer', gutter },
		});
		isotope = $grid.data('isotope');
		apply(false);

		// Lay out again as images arrive (lazy ones load as they scroll in).
		if (typeof $grid.imagesLoaded === 'function') {
			$grid.imagesLoaded().progress(() => isotope.layout());
		}

		// Isotope re-lays out on resize itself; only the gutter needs updating.
		// Namespaced per widget, so a re-render in the editor replaces it.
		$(window)
			.off(`resize.eaePortfolio${widgetId}`)
			.on(
				`resize.eaePortfolio${widgetId}`,
				debounce(() => {
					const next = gutterFor(root);
					if (next !== gutter && document.body.contains(grid)) {
						gutter = next;
						isotope.option({ masonry: { gutter } });
						isotope.layout();
					}
				}, 150)
			);
	};

	$(window).on('elementor/frontend/init', function () {
		window.elementorFrontend?.hooks.addAction(
			'frontend/element_ready/eae-portfolio.default',
			initPortfolio
		);
	});
})(jQuery);
