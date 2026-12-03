/**
 * Testimonials widget (eae-testimonials).
 *
 * Starts the carousel through Elementor's Swiper loader, which loads Swiper on
 * demand and turns autoplay and slide animation off for visitors who ask for
 * less motion. Grid display needs no script.
 *
 * @param {Function} $ jQuery.
 */
(function ($) {
	'use strict';

	/**
	 * Swiper breakpoints (min-width) from the site's Elementor breakpoints:
	 * the mobile values are the base, tablet applies above mobile, desktop
	 * above tablet.
	 *
	 * @param {Object} perView Slides per view by device.
	 * @param {Object} gap     Gap by device.
	 * @return {Object} Base options and breakpoints.
	 */
	const responsiveOptions = (perView = {}, gap = {}) => {
		const active =
			window.elementorFrontend?.config?.responsive?.activeBreakpoints ||
			{};
		const mobileMax = active.mobile?.value || 767;
		const tabletMax = active.tablet?.value || 1024;
		const pick = (values, device, fallback) => {
			const value = values?.[device];
			const number = Number(value);
			return value === undefined || value === '' || Number.isNaN(number)
				? fallback
				: number;
		};

		return {
			slidesPerView: pick(perView, 'mobile', 1),
			spaceBetween: pick(gap, 'mobile', 10),
			breakpoints: {
				[mobileMax + 1]: {
					slidesPerView: pick(perView, 'tablet', 2),
					spaceBetween: pick(gap, 'tablet', 10),
				},
				[tabletMax + 1]: {
					slidesPerView: pick(perView, 'desktop', 2),
					spaceBetween: pick(gap, 'desktop', 15),
				},
			},
		};
	};

	/**
	 * Swiper's own accessibility module, with the widget's translated labels.
	 *
	 * @param {Object} i18n Labels from the server.
	 * @return {Object} Swiper a11y options.
	 */
	const a11yOptions = (i18n = {}) => ({
		enabled: true,
		prevSlideMessage: i18n.prevSlide,
		nextSlideMessage: i18n.nextSlide,
		paginationBulletMessage: i18n.bullet,
		slideLabelMessage: i18n.slideLabel,
		containerRoleDescriptionMessage: i18n.carousel,
		itemRoleDescriptionMessage: i18n.slide,
	});

	/**
	 * Pause autoplay while the pointer is over the carousel (when Pause on
	 * hover is on) and while keyboard focus is inside it, so a slide cannot
	 * move away from what is being read. Swiper's own pauseOnMouseEnter is not
	 * used: with disableOnInteraction it stops autoplay for good on the first
	 * hover. Resumes only what it paused, so autoplay that is off (reduced
	 * motion) stays off.
	 *
	 * @param {HTMLElement} el      Swiper container.
	 * @param {Object}      swiper  Swiper instance.
	 * @param {boolean}     onHover Also pause on hover.
	 */
	const pauseWhileInUse = (el, swiper, onHover) => {
		const reasons = new Set();
		let paused = false;

		const hold = (reason) => {
			reasons.add(reason);
			if (swiper.autoplay?.running) {
				swiper.autoplay.stop();
				paused = true;
			}
		};
		const release = (reason) => {
			reasons.delete(reason);
			if (paused && reasons.size === 0) {
				paused = false;
				swiper.autoplay.start();
			}
		};

		if (onHover) {
			el.addEventListener('mouseenter', () => hold('hover'));
			el.addEventListener('mouseleave', () => release('hover'));
		}
		el.addEventListener('focusin', (event) => {
			if (event.target.matches(':focus-visible')) {
				hold('focus');
			}
		});
		el.addEventListener('focusout', (event) => {
			if (!el.contains(event.relatedTarget)) {
				release('focus');
			}
		});
	};

	const initTestimonials = ($scope) => {
		const root = $scope[0].querySelector('.eae-testimonials');
		const el = root?.querySelector('.eae-testimonials-swiper');
		if (!el || root.classList.contains('eae-testimonials--grid')) {
			return;
		}

		let settings;
		try {
			settings = JSON.parse(root.dataset.settings || '{}');
		} catch (e) {
			return;
		}

		const options = {
			...responsiveOptions(settings.slidesPerView, settings.spaceBetween),
			speed: Number(settings.speed) || 500,
			loop: !!settings.loop,
			centeredSlides: !!settings.centeredSlides,
			a11y: a11yOptions(settings.i18n),
		};

		if (settings.autoplay) {
			options.autoplay = {
				delay: Number(settings.delay) || 5000,
				disableOnInteraction: true,
			};
		}

		if (settings.navigation) {
			options.navigation = {
				nextEl: el.querySelector('.swiper-button-next'),
				prevEl: el.querySelector('.swiper-button-prev'),
			};
		}

		if (settings.pagination) {
			options.pagination = {
				el: el.querySelector('.swiper-pagination'),
				type: 'bullets',
				clickable: true,
			};
		}

		const SwiperLoader = window.elementorFrontend?.utils?.swiper;
		const created = SwiperLoader
			? new SwiperLoader(el, options)
			: Promise.resolve(
					window.Swiper ? new window.Swiper(el, options) : null
				);

		Promise.resolve(created).then((swiper) => {
			if (swiper && options.autoplay) {
				pauseWhileInUse(el, swiper, !!settings.pauseOnHover);
			}
		});
	};

	$(window).on('elementor/frontend/init', function () {
		window.elementorFrontend?.hooks.addAction(
			'frontend/element_ready/eae-testimonials.default',
			initTestimonials
		);
	});
})(jQuery);
