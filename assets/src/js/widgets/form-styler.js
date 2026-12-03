/**
 * Form Styler widget (eae-form-styler).
 *
 * Only the "Show Placeholders" option needs a script: when it is on, a field's
 * placeholder hides while the field has focus and comes back if it is left
 * empty; when it is off, placeholders are removed. Layout is CSS only (the
 * Mailchimp form used to get a <br> before each field from here).
 *
 * @param {Function} $ jQuery.
 */
(function ($) {
	'use strict';

	const initFormStyler = ($scope) => {
		const template = $scope[0].querySelector('.eae-form-styler__template');
		if (!template || template.dataset.eaeReady) {
			return;
		}
		template.dataset.eaeReady = 'true';

		const show = template.classList.contains('eae-show-placeholders');

		template
			.querySelectorAll('input[placeholder], textarea[placeholder]')
			.forEach((field) => {
				if (!show) {
					field.removeAttribute('placeholder');
					return;
				}
				const placeholder = field.getAttribute('placeholder');
				field.addEventListener('focus', () =>
					field.removeAttribute('placeholder')
				);
				field.addEventListener('blur', () => {
					if (!field.value) {
						field.setAttribute('placeholder', placeholder);
					}
				});
			});
	};

	$(window).on('elementor/frontend/init', function () {
		window.elementorFrontend?.hooks.addAction(
			'frontend/element_ready/eae-form-styler.default',
			initFormStyler
		);
	});
})(jQuery);
