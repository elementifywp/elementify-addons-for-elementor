/**
 * Tabs widget (eae-tabs).
 *
 * Follows the WAI-ARIA tabs pattern: one tab in the tab order, arrow keys,
 * Home and End move between tabs, Enter and Space open one. The server marks
 * the open tab, so this only keeps the state in sync. Optional: open a tab
 * from a #anchor in the URL, and stack the tabs as an accordion below an
 * Elementor breakpoint.
 *
 * @param {Function} $ jQuery.
 */
(function ($) {
	'use strict';

	const NEXT_KEYS = ['ArrowRight', 'ArrowDown'];
	const PREV_KEYS = ['ArrowLeft', 'ArrowUp'];

	const prefersReducedMotion = () =>
		window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	/**
	 * Wire up one widget. Nested Tabs widgets are wired by their own handler,
	 * so only this widget's direct titles and panels are touched.
	 *
	 * @param {HTMLElement} root The .eae-tabs element.
	 */
	function initTabs(root) {
		if (root.dataset.eaeTabsReady) {
			return;
		}

		const tab = root.querySelector(':scope > .eae-tab');
		const list = tab?.querySelector(':scope > .eae-tab__list');
		const content = tab?.querySelector(':scope > .eae-tab__content');
		if (!list || !content) {
			return;
		}

		root.dataset.eaeTabsReady = 'true';

		const titles = Array.from(list.children);
		const panels = Array.from(content.children);

		const select = (index, focus) => {
			titles.forEach((title, i) => {
				const isActive = i === index;
				title.classList.toggle('is--active', isActive);
				title.setAttribute(
					'aria-selected',
					isActive ? 'true' : 'false'
				);
				title.tabIndex = isActive ? 0 : -1;

				if (panels[i]) {
					panels[i].classList.toggle('is--active', isActive);
					panels[i].hidden = !isActive;
				}
			});

			if (focus) {
				titles[index].focus();
			}
		};

		const indexOf = (target) =>
			titles.indexOf(target.closest('[role="tab"]'));

		list.addEventListener('click', (event) => {
			const index = indexOf(event.target);
			if (index > -1) {
				select(index, false);
			}
		});

		list.addEventListener('keydown', (event) => {
			const current = indexOf(event.target);
			if (current < 0) {
				return;
			}

			let next = null;
			if (NEXT_KEYS.includes(event.key)) {
				next = (current + 1) % titles.length;
			} else if (PREV_KEYS.includes(event.key)) {
				next = (current - 1 + titles.length) % titles.length;
			} else if (event.key === 'Home') {
				next = 0;
			} else if (event.key === 'End') {
				next = titles.length - 1;
			} else if (event.key === 'Enter' || event.key === ' ') {
				next = current;
			}

			if (next !== null) {
				event.preventDefault();
				select(next, true);
			}
		});

		// Open the tab named in the URL's #anchor.
		const openFromHash = () => {
			const hash = decodeURIComponent(window.location.hash.slice(1));
			if (!hash) {
				return;
			}
			const index = titles.findIndex((t) => t.dataset.anchor === hash);
			if (index > -1) {
				select(index, false);
				root.scrollIntoView({
					behavior: prefersReducedMotion() ? 'auto' : 'smooth',
					block: 'start',
				});
			}
		};
		openFromHash();
		window.addEventListener('hashchange', openFromHash);

		// Accordion below the chosen Elementor breakpoint.
		const device = root.dataset.accordion;
		const breakpoint =
			window.elementorFrontend?.config?.responsive?.activeBreakpoints?.[
				device
			]?.value;
		if (breakpoint) {
			const query = window.matchMedia(`(max-width: ${breakpoint}px)`);
			const apply = () =>
				root.classList.toggle('is-accordion', query.matches);
			apply();
			query.addEventListener('change', apply);
		}
	}

	$(window).on('elementor/frontend/init', function () {
		window.elementorFrontend?.hooks.addAction(
			'frontend/element_ready/eae-tabs.default',
			($scope) => {
				const root = $scope[0].querySelector('.eae-tabs');
				if (root) {
					initTabs(root);
				}
			}
		);
	});
})(jQuery);
