/**
 * Logos widget (eae-logos): the scrolling layout.
 *
 * CSS moves the track by half its width, so the track must hold two equal
 * halves, each at least as wide as the widget; otherwise a gap shows. The
 * logos are repeated until one half fills the widget, then the half is
 * copied. Copies are hidden from screen readers and from the keyboard.
 *
 * Nothing runs in the grid layout, or for visitors who ask for less motion
 * (they get the logos as a static, wrapping row).
 *
 * @param {Function} $ jQuery.
 */
(function ($) {
	'use strict';

	const MAX_COPIES = 12;

	const hideCopy = (copy) => {
		copy.setAttribute('aria-hidden', 'true');
		copy.inert = true;
		copy.querySelectorAll('a, button, [tabindex]').forEach((el) => {
			el.setAttribute('tabindex', '-1');
		});
		copy.classList.add('is-copy');
		return copy;
	};

	const initLogos = ($scope) => {
		const scroller = $scope[0].querySelector('.eae-logo-scroller');
		const inner = scroller?.querySelector('.scroller__inner');
		if (
			!inner ||
			scroller.dataset.layout === 'grid' ||
			scroller.hasAttribute('data-animated') ||
			window.matchMedia('(prefers-reduced-motion: reduce)').matches
		) {
			return;
		}

		const originals = Array.from(inner.children);
		if (!originals.length) {
			return;
		}

		// Measure as one row, before the animation styles apply.
		scroller.setAttribute('data-animated', 'measuring');
		const gap = parseFloat(getComputedStyle(inner).columnGap) || 0;
		const setWidth = inner.getBoundingClientRect().width + gap;
		const available = scroller.clientWidth;

		// One half: the logos, repeated until they are at least as wide as the widget.
		const repeats = Math.min(
			MAX_COPIES,
			Math.max(1, Math.ceil(available / (setWidth || 1)))
		);
		for (let r = 1; r < repeats; r++) {
			originals.forEach((item) =>
				inner.appendChild(hideCopy(item.cloneNode(true)))
			);
		}
		// The second half.
		Array.from(inner.children).forEach((item) =>
			inner.appendChild(hideCopy(item.cloneNode(true)))
		);

		// Scroll Speed is the time one set of logos takes, so repeating them
		// does not speed the movement up.
		scroller.style.setProperty('--eae-logo-repeat', String(repeats));
		scroller.setAttribute('data-animated', 'true');
	};

	$(window).on('elementor/frontend/init', function () {
		window.elementorFrontend?.hooks.addAction(
			'frontend/element_ready/eae-logos.default',
			initLogos
		);
	});
})(jQuery);
