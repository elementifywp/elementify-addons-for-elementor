/**
 * Animated Text widget (eae-animated-text).
 *
 * The server prints the first phrase (and every phrase for screen readers),
 * so the text reads correctly before the script runs, without it, and for
 * visitors who ask for less motion: for them nothing animates.
 *
 * Typing uses Typed.js. The other animations rotate the phrases the server
 * printed, with CSS keyframes doing the motion.
 *
 * @param {Function} $ jQuery.
 */
(function ($) {
	'use strict';

	const prefersReducedMotion = () =>
		window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	const startTyping = (root, settings) => {
		const el = root.querySelector('.eae-animated-text__typed');
		if (!el || typeof window.Typed === 'undefined') {
			return;
		}
		el.textContent = '';
		// eslint-disable-next-line no-new
		new window.Typed(el, {
			strings: settings.strings,
			typeSpeed: settings.typeSpeed || 30,
			backSpeed: settings.backSpeed || 20,
			startDelay: settings.startDelay || 30,
			backDelay: settings.backDelay || 20,
			loop: !!settings.loop,
			showCursor: settings.showCursor !== false,
			cursorChar: settings.cursorChar || '|',
			fadeOut: !!settings.fadeOut,
			smartBackspace: settings.smartBackspace !== false,
		});
	};

	const startRotating = (root, settings) => {
		const words = Array.from(
			root.querySelectorAll('.eae-animated-text__word')
		);
		if (words.length < 2) {
			return;
		}
		const wait = Math.max(500, Number(settings.rotationDuration) || 2500);
		let current = 0;

		const next = () => {
			// Stop once the widget is gone (editor re-render).
			if (!document.body.contains(root)) {
				return;
			}
			const following = (current + 1) % words.length;
			if (following === 0 && !settings.loop) {
				return;
			}
			words.forEach((word) => word.classList.remove('is-leaving'));
			words[current].classList.remove('is-active');
			words[current].classList.add('is-leaving');
			words[following].classList.add('is-active');
			current = following;
			setTimeout(next, wait);
		};
		setTimeout(next, wait);
	};

	const initAnimatedText = ($scope) => {
		const root = $scope[0].querySelector('.eae-animated-text');
		if (!root || root.dataset.eaeReady) {
			return;
		}

		let settings;
		try {
			settings = JSON.parse(root.dataset.settings || '{}');
		} catch (e) {
			return;
		}
		if (!Array.isArray(settings.strings) || !settings.strings.length) {
			return;
		}
		root.dataset.eaeReady = 'true';

		// Less motion: the first phrase the server printed stays as it is.
		if (prefersReducedMotion()) {
			return;
		}

		const start = () =>
			(settings.animation || 'typing') === 'typing'
				? startTyping(root, settings)
				: startRotating(root, settings);

		if (settings.startOnView && 'IntersectionObserver' in window) {
			const observer = new window.IntersectionObserver((entries) => {
				if (entries.some((entry) => entry.isIntersecting)) {
					observer.disconnect();
					start();
				}
			});
			observer.observe(root);
		} else {
			start();
		}
	};

	$(window).on('elementor/frontend/init', function () {
		window.elementorFrontend?.hooks.addAction(
			'frontend/element_ready/eae-animated-text.default',
			initAnimatedText
		);
	});
})(jQuery);
