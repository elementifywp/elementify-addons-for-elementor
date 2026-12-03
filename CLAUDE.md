# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

WordPress plugin that adds widgets and a template library to Elementor. Requires PHP 8.0, WordPress 6.4 and Elementor. Text domain and slug: `elementify-addons-for-elementor`. Its structure, dashboard and toolchain follow the sibling plugin `../elementify-framework-private` (the reference), adapted rather than copied.

Local site: `elewp` (Herd), at `http://elewp.test`, WordPress root `/Users/rws/Herd/elewp` (run wp-cli with `--path=/Users/rws/Herd/elewp`).

## Commands

```bash
npm run start            # webpack watch (wp-scripts)
npm run build            # development build into assets/build/
npm run build:prod       # production build + `composer install --no-dev` (re-run `composer install` afterwards to get dev tools back)
npm run release          # build:prod + make-pot + `grunt release` → build/<slug>/ and a ZIP (build/ is not tracked)

npm run lint:js          # ESLint on assets/src (lint:js:fix to fix)
npm run lint:css         # Stylelint on assets/src/css
composer lint:phpcs      # WPCS + VIP rules (phpcs.xml.dist); `composer format` runs phpcbf
composer phpstan         # PHPStan level 8 (Elementor stubs scanned from vendor/wpackagist-plugin/elementor)
composer lint:php        # PHP syntax check (parallel-lint)

composer test            # PHPUnit; needs the WP test library first: bin/install-wp-tests.sh <db> <user> <pass> [host]
vendor/bin/phpunit -c phpunit.xml.dist --filter <test_name>   # single test
```

Current baseline: phpcs 0 errors (27 accepted VIP warnings), PHPStan 0 errors, ESLint and Stylelint 0 problems. `tests/` only holds a sample test. The repo's `cypress/` project is old boilerplate pointed at `http://plugin.local/`, not at `elewp`.

## Architecture

**Bootstrap.** `elementify-addons-for-elementor.php` defines the `ELEMENTIFY_ADDONS_FOR_ELEMENTOR_*` constants and stays parseable on old PHP (it only shows a notice below 8.0). It then loads `inc/Autoloader.php` (Composer PSR-4 `ElementifyAddons\` → `inc/`), registers `Lifecycle` activation/deactivation, and starts `Main::instance()`.

**Modules.** `inc/Main.php` lists `REGISTRABLE_CLASSES`. Each implements `Contracts\Interfaces\Registrable::register_hooks()` and is created once; add new modules there. `Main::instance()->get_instance_of( Class::class )` returns the shared instance.

**Load order.** This plugin loads before Elementor, so code that needs Elementor classes hooks `elementor/init` (see `Library\Manager`, `Elementor\Integration`) instead of running at registration time.

**Settings.** One option, `elementify-addons-for-elementor` (`Settings\Settings::OPTION`): an array of widget key → bool.
- `Settings\Widgets::DEFINITIONS` is the widget registry (key → class, icon, default). Adding a widget means a class in `inc/Modules/Elementor/Widgets/` plus an entry here. `Elementor\Integration` registers only the enabled ones.
- `Settings::update_options()` merges partial updates. The legacy `Utils::update_options()` keeps the old behaviour: keys left out reset to their defaults.
- The defaults and schema are filterable (`elementify_addons_for_elementor_default_options`, `..._options_schema`).

**REST** (namespace `elementify-addons-for-elementor/v1`, base class `Rest\Abstract_REST_Controller`).
- `/settings`: the dashboard's toggles. Needs `manage_options`.
- `/templates` and `/template/<id>`: the template library. Registered only when Elementor's `Source_Base` exists.

**Template library.**
- `Library\Source` fetches from `templates.elementifywp.com` and caches the list in the `eae_library_cache` transient for a week.
- `Library\Manager` adds the editor modal (`assets/src/js/editor/`) and the `wp_ajax_eae_insert_template` import handler. The handler only returns the elements; the editor inserts them, and nothing is saved until the user saves.
- The modal is built from `@wordpress/components`, so the editor stylesheet depends on the `wp-components` style (Elementor's editor doesn't load it).

**Dashboard.**
- `Settings\Admin` adds the top-level menu and prints `<div id="elementify-addons-for-elementor">`.
- It localizes `ElementifyAddonsLocalize`; the `dashboard` key comes from `Settings\Dashboard::get_data()`.
- The React app (`assets/src/js/admin/`) uses `@wordpress/components` and keeps the tab in `?tab=`. Old `#/settings` hashes still work.
- Widget toggles save instantly and roll back on error.
- The Settings tab appears only when something registers a section. Sections come from the PHP filter `elementify_addons_for_elementor_settings_sections` and the JS registry `window.ElementifyAddons.settingsSections` (`admin/registry.js`).
- Styles live in `assets/src/css/admin.css`, scoped to `.eae-dash` with `--eae-*` tokens.

**Assets.** `webpack.config.js` exports two configs:
- `scripts`: `admin`, `editor`, `main` and `widget` JS.
- `styles`: every top-level `assets/src/css/*.{css,scss}`.

`Core\Assets` registers the handles and reads versions and dependencies from the generated `*.asset.php`. Third-party front-end libraries (Swiper, Isotope, Typed, imagesLoaded) live in `assets/src/libraries/` and are copied unchanged into `assets/build/libraries/`; `assets/build/` is committed.

## Compatibility rules

These are public surface: Pro add-ons, child classes and existing sites depend on them. Don't rename or remove them without a migration and the owner's approval.
- The option name and its keys.
- REST routes, AJAX actions and nonces.
- Hook and filter names, script and style handles, and JS globals (`ElementifyAddonsLocalize`, `etiOpenModal`).
- Pre-1.1 class names. Old global class names are mapped to the new namespaced classes by `class_alias` in `Autoloader::LEGACY_CLASSES`, and the deprecated `get_instance()` lives in the `Contracts\Traits\Legacy_Instance` trait. Keep both.

`Widgets\FormStyler` overrides `add_control()` to give every WPForms selector a Fluent Forms counterpart (`FLUENT_SELECTOR_MAP`), so the style controls cover Fluent Forms without separate controls. Add new WPForms selectors as usual; extend the map if a new kind of field needs a Fluent equivalent.

Prefer docblock return types over native ones on public widget methods, so classes that override them don't fatal. Widgets declare `strict_types`, so cast settings values before passing them to typed functions (imported data can hold numbers where strings are expected).

`uninstall.php` hard-codes the option and transient names, because the plugin isn't loaded during uninstall. Update it whenever you add stored data.
