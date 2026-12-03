/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	var __webpack_modules__ = ({

/***/ "./assets/src/js/admin/App.jsx":
/*!*************************************!*\
  !*** ./assets/src/js/admin/App.jsx ***!
  \*************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @wordpress/element */ "@wordpress/element");
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_wordpress_element__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @wordpress/i18n */ "@wordpress/i18n");
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_wordpress_i18n__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _components_Header__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./components/Header */ "./assets/src/js/admin/components/Header.jsx");
/* harmony import */ var _components_Toast__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./components/Toast */ "./assets/src/js/admin/components/Toast.jsx");
/* harmony import */ var _screens_Home__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./screens/Home */ "./assets/src/js/admin/screens/Home.jsx");
/* harmony import */ var _screens_Widgets__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ./screens/Widgets */ "./assets/src/js/admin/screens/Widgets.jsx");
/* harmony import */ var _screens_Settings__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ./screens/Settings */ "./assets/src/js/admin/screens/Settings.jsx");
/* harmony import */ var _registry__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ./registry */ "./assets/src/js/admin/registry.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! react/jsx-runtime */ "react/jsx-runtime");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8___default = /*#__PURE__*/__webpack_require__.n(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__);
/**
 * Dashboard shell: product bar, tab navigation and the active screen.
 * The active tab is mirrored in the URL (`&tab=`) so it survives reloads
 * and can be linked to.
 */









const BASE_TABS = [{
  id: 'home',
  label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_1__.__)('Home', 'elementify-addons-for-elementor'),
  Screen: _screens_Home__WEBPACK_IMPORTED_MODULE_4__["default"]
}, {
  id: 'widgets',
  label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_1__.__)('Widgets', 'elementify-addons-for-elementor'),
  Screen: _screens_Widgets__WEBPACK_IMPORTED_MODULE_5__["default"]
}];
const SETTINGS_TAB = {
  id: 'settings',
  label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_1__.__)('Settings', 'elementify-addons-for-elementor'),
  Screen: _screens_Settings__WEBPACK_IMPORTED_MODULE_6__["default"]
};
const initialTab = tabs => {
  const tab = new URLSearchParams(window.location.search).get('tab');
  if (tabs.some(item => item.id === tab)) {
    return tab;
  }

  // Links from 1.0.x used the hash router: #/settings/widgets.
  return window.location.hash.startsWith('#/settings') ? 'widgets' : 'home';
};
const App = ({
  data
}) => {
  const [tabs] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useState)(() => (0,_registry__WEBPACK_IMPORTED_MODULE_7__.hasSettings)(data) ? [...BASE_TABS, SETTINGS_TAB] : BASE_TABS);
  const [active, setActive] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useState)(() => initialTab(tabs));
  const [toast, setToast] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useState)(null);
  const tabRefs = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useRef)({});
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    const url = new URL(window.location.href);
    url.searchParams.set('tab', active);
    url.hash = '';
    window.history.replaceState(null, '', url);
  }, [active]);
  const notify = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useCallback)((message, status = 'success') => setToast({
    message,
    status,
    id: Date.now()
  }), []);

  // Arrow keys move between tabs (WAI-ARIA tabs pattern).
  const onKeyDown = event => {
    const index = tabs.findIndex(tab => tab.id === active);
    let next = null;
    if (event.key === 'ArrowRight') {
      next = tabs[(index + 1) % tabs.length];
    } else if (event.key === 'ArrowLeft') {
      next = tabs[(index - 1 + tabs.length) % tabs.length];
    } else if (event.key === 'Home') {
      next = tabs[0];
    } else if (event.key === 'End') {
      next = tabs[tabs.length - 1];
    }
    if (next) {
      event.preventDefault();
      setActive(next.id);
      tabRefs.current[next.id]?.focus();
    }
  };
  const {
    Screen
  } = tabs.find(tab => tab.id === active);
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsxs)("div", {
    className: "eae-dash",
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)(_components_Header__WEBPACK_IMPORTED_MODULE_2__["default"], {
      product: data.product || {},
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)("div", {
        className: "eae-dash-tabs",
        role: "tablist",
        "aria-label": (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_1__.__)('Dashboard sections', 'elementify-addons-for-elementor'),
        children: tabs.map(tab => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)("button", {
          ref: node => tabRefs.current[tab.id] = node,
          type: "button",
          role: "tab",
          id: `eae-tab-${tab.id}`,
          "aria-selected": active === tab.id,
          "aria-controls": `eae-panel-${tab.id}`,
          tabIndex: active === tab.id ? 0 : -1,
          className: "eae-dash-tab",
          onClick: () => setActive(tab.id),
          onKeyDown: onKeyDown,
          children: tab.label
        }, tab.id))
      })
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)("main", {
      className: "eae-dash-main",
      role: "tabpanel",
      id: `eae-panel-${active}`,
      "aria-labelledby": `eae-tab-${active}`,
      tabIndex: 0,
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)(Screen, {
        data: data,
        notify: notify,
        goTo: setActive
      })
    }), toast && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)(_components_Toast__WEBPACK_IMPORTED_MODULE_3__["default"], {
      ...toast,
      onDone: () => setToast(null)
    }, toast.id)]
  });
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (App);

/***/ }),

/***/ "./assets/src/js/admin/components/Card.jsx":
/*!*************************************************!*\
  !*** ./assets/src/js/admin/components/Card.jsx ***!
  \*************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react/jsx-runtime */ "react/jsx-runtime");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__);

/**
 * Bordered surface with an optional header row.
 * @param {Object}  root0
 * @param {string}  root0.title
 * @param {string}  root0.description
 * @param {Element} root0.action
 * @param {string}  root0.className
 * @param {Element} root0.children
 * @param {string}  root0.as
 */
const Card = ({
  title,
  description,
  action,
  className = '',
  children,
  as: Tag = 'section'
}) => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)(Tag, {
  className: `eae-card ${className}`,
  children: [(title || action) && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("div", {
    className: "eae-card-head",
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("div", {
      children: [title && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("h2", {
        className: "eae-card-title",
        children: title
      }), description && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("p", {
        className: "eae-card-desc",
        children: description
      })]
    }), action]
  }), children]
});
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (Card);

/***/ }),

/***/ "./assets/src/js/admin/components/Header.jsx":
/*!***************************************************!*\
  !*** ./assets/src/js/admin/components/Header.jsx ***!
  \***************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @wordpress/i18n */ "@wordpress/i18n");
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _wordpress_components__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @wordpress/components */ "@wordpress/components");
/* harmony import */ var _wordpress_components__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! react/jsx-runtime */ "react/jsx-runtime");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__);
/**
 * Product bar: identity on the left, primary actions on the right, tabs
 * underneath (passed as children).
 */



const Header = ({
  product,
  children
}) => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsxs)("header", {
  className: "eae-dash-header",
  children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsxs)("div", {
    className: "eae-dash-header-inner",
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsxs)("div", {
      className: "eae-dash-brand",
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsxs)("h1", {
        className: "eae-dash-title",
        children: [product.logo && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)("img", {
          src: product.logo,
          alt: "",
          width: "32",
          height: "32"
        }), product.name]
      }), product.version && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)("span", {
        className: "eae-dash-version",
        children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.sprintf)(/* translators: %s: plugin version number. */
        (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('v%s', 'elementify-addons-for-elementor'), product.version)
      })]
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsxs)("div", {
      className: "eae-dash-actions",
      children: [product.docsUrl && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsxs)("a", {
        className: "eae-btn eae-btn-ghost",
        href: product.docsUrl,
        target: "_blank",
        rel: "noreferrer",
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.Dashicon, {
          icon: "book"
        }), (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('Documentation', 'elementify-addons-for-elementor'), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)("span", {
          className: "screen-reader-text",
          children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('(opens in a new tab)', 'elementify-addons-for-elementor')
        })]
      }), product.newPageUrl && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsxs)("a", {
        className: "eae-btn eae-btn-primary",
        href: product.newPageUrl,
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.Dashicon, {
          icon: "edit-page"
        }), (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('Build a Page', 'elementify-addons-for-elementor')]
      })]
    })]
  }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)("div", {
    className: "eae-dash-header-inner eae-dash-header-tabs",
    children: children
  })]
});
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (Header);

/***/ }),

/***/ "./assets/src/js/admin/components/Switch.jsx":
/*!***************************************************!*\
  !*** ./assets/src/js/admin/components/Switch.jsx ***!
  \***************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react/jsx-runtime */ "react/jsx-runtime");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__);

/**
 * Accessible on/off switch.
 * @param {Object}   root0
 * @param {boolean}  root0.checked
 * @param {boolean}  root0.disabled
 * @param {string}   root0.label
 * @param {Function} root0.onChange
 */
const Switch = ({
  checked,
  disabled,
  label,
  onChange
}) => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("button", {
  type: "button",
  role: "switch",
  "aria-checked": checked,
  "aria-label": label,
  disabled: disabled,
  className: "eae-switch",
  onClick: () => onChange(!checked),
  children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("span", {
    className: "eae-switch-thumb",
    "aria-hidden": "true"
  })
});
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (Switch);

/***/ }),

/***/ "./assets/src/js/admin/components/Toast.jsx":
/*!**************************************************!*\
  !*** ./assets/src/js/admin/components/Toast.jsx ***!
  \**************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @wordpress/element */ "@wordpress/element");
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_wordpress_element__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! react/jsx-runtime */ "react/jsx-runtime");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__);
/**
 * Transient status message, announced to screen readers.
 */


const Toast = ({
  message,
  status,
  onDone
}) => {
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    const timer = setTimeout(onDone, 4000);
    return () => clearTimeout(timer);
  }, [onDone]);
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)("div", {
    className: `eae-toast is-${status}`,
    role: status === 'error' ? 'alert' : 'status',
    children: message
  });
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (Toast);

/***/ }),

/***/ "./assets/src/js/admin/registry.js":
/*!*****************************************!*\
  !*** ./assets/src/js/admin/registry.js ***!
  \*****************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   getSettingsSections: () => (/* binding */ getSettingsSections),
/* harmony export */   hasSettings: () => (/* binding */ hasSettings)
/* harmony export */ });
/* harmony import */ var _components_Card__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./components/Card */ "./assets/src/js/admin/components/Card.jsx");
/* harmony import */ var _components_Switch__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./components/Switch */ "./assets/src/js/admin/components/Switch.jsx");
/**
 * Public extension point for add-ons: `window.ElementifyAddons`.
 *
 * - settingsSections: { key: Component } rendered on the Settings tab
 *   (see Admin::get_settings_sections()).
 * - components: the dashboard's building blocks, so sections match it.
 */


window.ElementifyAddons = window.ElementifyAddons || {};
window.ElementifyAddons.settingsSections = window.ElementifyAddons.settingsSections || {};
window.ElementifyAddons.components = {
  Card: _components_Card__WEBPACK_IMPORTED_MODULE_0__["default"],
  Switch: _components_Switch__WEBPACK_IMPORTED_MODULE_1__["default"]
};

/**
 * Registered settings section components.
 *
 * @return {Object} Section key => component.
 */
const getSettingsSections = () => window.ElementifyAddons.settingsSections || {};

/**
 * Whether the Settings tab has a section to show.
 *
 * @param {Object} data Dashboard data.
 * @return {boolean} True when at least one section has a component.
 */
const hasSettings = data => Object.keys(data.settings || {}).some(key => getSettingsSections()[key]);

/***/ }),

/***/ "./assets/src/js/admin/screens/Home.jsx":
/*!**********************************************!*\
  !*** ./assets/src/js/admin/screens/Home.jsx ***!
  \**********************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @wordpress/element */ "@wordpress/element");
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_wordpress_element__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @wordpress/i18n */ "@wordpress/i18n");
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_wordpress_i18n__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _wordpress_components__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @wordpress/components */ "@wordpress/components");
/* harmony import */ var _wordpress_components__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(_wordpress_components__WEBPACK_IMPORTED_MODULE_2__);
/* harmony import */ var _components_Card__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../components/Card */ "./assets/src/js/admin/components/Card.jsx");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! react/jsx-runtime */ "react/jsx-runtime");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4___default = /*#__PURE__*/__webpack_require__.n(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__);
/**
 * Home: welcome, how to use the widgets, and community / support links
 * (from the `elementify_addons_for_elementor_white_label_options` filter).
 */





const WELCOME_KEY = 'eae-dashboard-welcome-dismissed';
const isDismissed = () => {
  try {
    return '1' === window.localStorage.getItem(WELCOME_KEY);
  } catch (error) {
    return false;
  }
};
const Hero = ({
  data,
  goTo
}) => {
  const widgets = data.widgets || [];
  const active = widgets.filter(widget => widget.enabled).length;
  const [dismissed, setDismissed] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useState)(isDismissed);
  const dismiss = () => {
    setDismissed(true);
    try {
      window.localStorage.setItem(WELCOME_KEY, '1');
    } catch (error) {
      // Private mode: dismissed for this page view only.
    }
  };
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("section", {
    className: "eae-hero",
    "aria-labelledby": "eae-hero-title",
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("p", {
      className: "eae-eyebrow",
      children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_1__.__)('Welcome', 'elementify-addons-for-elementor')
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("h2", {
      id: "eae-hero-title",
      className: "eae-hero-title",
      children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_1__.sprintf)(/* translators: %s: plugin name. */
      (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_1__.__)('Build faster with %s', 'elementify-addons-for-elementor'), data.product?.name || '')
    }), data.welcome && !dismissed && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("p", {
      className: "eae-hero-text",
      children: [data.welcome, ' ', /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("button", {
        type: "button",
        className: "eae-link",
        onClick: dismiss,
        children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_1__.__)('Dismiss', 'elementify-addons-for-elementor')
      })]
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
      className: "eae-hero-actions",
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("button", {
        type: "button",
        className: "eae-btn eae-btn-primary",
        onClick: () => goTo('widgets'),
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_2__.Dashicon, {
          icon: "screenoptions"
        }), (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_1__.sprintf)(/* translators: 1: active widgets, 2: total widgets. */
        (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_1__.__)('Manage widgets (%1$d/%2$d active)', 'elementify-addons-for-elementor'), active, widgets.length)]
      }), data.product?.newPageUrl && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("a", {
        className: "eae-btn eae-btn-ghost",
        href: data.product.newPageUrl,
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_2__.Dashicon, {
          icon: "edit-page"
        }), (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_1__.__)('Build a Page', 'elementify-addons-for-elementor')]
      })]
    })]
  });
};
const STEPS = [{
  title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_1__.__)('Open the Elementor editor', 'elementify-addons-for-elementor'),
  text: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_1__.__)('Edit a page or post with Elementor, from “Edit with Elementor” in your dashboard.', 'elementify-addons-for-elementor')
}, {
  title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_1__.__)('Find the widgets', 'elementify-addons-for-elementor'),
  text: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_1__.__)('In the Elementor panel, search for a widget or open the Elementify Addons category.', 'elementify-addons-for-elementor')
}, {
  title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_1__.__)('Add a widget', 'elementify-addons-for-elementor'),
  text: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_1__.__)('Drag it into a section or column, or click “+” in a section and pick it from the list.', 'elementify-addons-for-elementor')
}, {
  title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_1__.__)('Customize it', 'elementify-addons-for-elementor'),
  text: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_1__.__)('Set its content in the Content tab, colors and typography in Style, and motion, spacing and custom CSS in Advanced.', 'elementify-addons-for-elementor')
}];
const HowTo = () => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_components_Card__WEBPACK_IMPORTED_MODULE_3__["default"], {
  title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_1__.__)('How to use the widgets', 'elementify-addons-for-elementor'),
  className: "eae-howto",
  children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("ol", {
    className: "eae-steps",
    children: STEPS.map((step, index) => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("li", {
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("span", {
        className: "eae-step-number",
        "aria-hidden": "true",
        children: index + 1
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("h3", {
          className: "eae-step-title",
          children: step.title
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("p", {
          children: step.text
        })]
      })]
    }, step.title))
  })
});
const Resources = ({
  items
}) => {
  if (!items?.length) {
    return null;
  }
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("section", {
    "aria-labelledby": "eae-resources-title",
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("div", {
      className: "eae-section-head",
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("h2", {
        id: "eae-resources-title",
        className: "eae-section-title",
        children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_1__.__)('Resources', 'elementify-addons-for-elementor')
      })
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("ul", {
      className: "eae-resources",
      children: items.map(item => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("li", {
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)(_components_Card__WEBPACK_IMPORTED_MODULE_3__["default"], {
          as: "div",
          className: "eae-resource",
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
            className: "eae-resource-head",
            children: [item.icon &&
            /*#__PURE__*/
            // Sanitized server-side (wp_kses, SVG elements only).
            (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("span", {
              className: "eae-icon-tile",
              "aria-hidden": "true",
              dangerouslySetInnerHTML: {
                __html: item.icon
              }
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("h3", {
              className: "eae-card-title",
              children: item.title
            })]
          }), item.text && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("p", {
            className: "eae-card-desc",
            children: item.text
          }), item.links.map(link => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("a", {
            className: "eae-link",
            href: link.url,
            target: "_blank",
            rel: "noreferrer",
            children: [link.title, /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("span", {
              className: "screen-reader-text",
              children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_1__.__)('(opens in a new tab)', 'elementify-addons-for-elementor')
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_2__.Dashicon, {
              icon: "arrow-right-alt2"
            })]
          }, link.url))]
        })
      }, item.title))
    })]
  });
};
const Home = ({
  data,
  goTo
}) => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
  className: "eae-home",
  children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
    className: "eae-home-top",
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(Hero, {
      data: data,
      goTo: goTo
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(HowTo, {})]
  }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(Resources, {
    items: data.resources
  })]
});
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (Home);

/***/ }),

/***/ "./assets/src/js/admin/screens/Settings.jsx":
/*!**************************************************!*\
  !*** ./assets/src/js/admin/screens/Settings.jsx ***!
  \**************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _registry__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ../registry */ "./assets/src/js/admin/registry.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! react/jsx-runtime */ "react/jsx-runtime");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__);
/**
 * Settings: sections added by add-ons. Each key the PHP side sends
 * (Admin::get_settings_sections()) renders the component registered as
 * window.ElementifyAddons.settingsSections[ key ], with that key's data.
 */


const Settings = ({
  data,
  notify
}) => {
  const components = (0,_registry__WEBPACK_IMPORTED_MODULE_0__.getSettingsSections)();
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)("div", {
    className: "eae-settings",
    children: Object.keys(data.settings || {}).filter(key => components[key]).map(key => {
      const Section = components[key];
      return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(Section, {
        config: data.settings[key],
        notify: notify
      }, key);
    })
  });
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (Settings);

/***/ }),

/***/ "./assets/src/js/admin/screens/Widgets.jsx":
/*!*************************************************!*\
  !*** ./assets/src/js/admin/screens/Widgets.jsx ***!
  \*************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _wordpress_api_fetch__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @wordpress/api-fetch */ "@wordpress/api-fetch");
/* harmony import */ var _wordpress_api_fetch__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_wordpress_api_fetch__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @wordpress/element */ "@wordpress/element");
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_wordpress_element__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @wordpress/i18n */ "@wordpress/i18n");
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__);
/* harmony import */ var _components_Switch__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../components/Switch */ "./assets/src/js/admin/components/Switch.jsx");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! react/jsx-runtime */ "react/jsx-runtime");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4___default = /*#__PURE__*/__webpack_require__.n(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__);
/**
 * Widgets: switch the plugin's Elementor widgets on and off. Each change
 * is saved straight away through the plugin's settings endpoint
 * (option `elementify-addons-for-elementor`).
 */





const Widgets = ({
  data,
  notify
}) => {
  const [widgets, setWidgets] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(data.widgets || []);
  const [saving, setSaving] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(false);
  const canManage = !!data.caps?.manageOptions;

  /**
   * Save some widget states; roll back on failure.
   *
   * @param {Object} changes Widget id => enabled.
   * @param {string} message Toast shown on success.
   */
  const save = (changes, message) => {
    const previous = widgets;
    setWidgets(widgets.map(widget => widget.id in changes ? {
      ...widget,
      enabled: changes[widget.id]
    } : widget));
    setSaving(true);
    _wordpress_api_fetch__WEBPACK_IMPORTED_MODULE_0___default()({
      path: data.restPath,
      method: 'POST',
      data: changes
    }).then(saved => {
      setWidgets(current => current.map(widget => ({
        ...widget,
        enabled: !!saved?.[widget.id]
      })));
      notify(message);
    }).catch(error => {
      setWidgets(previous);
      notify(error?.message || (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Could not save. Please try again.', 'elementify-addons-for-elementor'), 'error');
    }).finally(() => setSaving(false));
  };
  const toggle = (widget, enabled) => save({
    [widget.id]: enabled
  }, enabled ? (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.sprintf)(/* translators: %s: widget name. */
  (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('%s turned on.', 'elementify-addons-for-elementor'), widget.label) : (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.sprintf)(/* translators: %s: widget name. */
  (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('%s turned off.', 'elementify-addons-for-elementor'), widget.label));
  const setAll = enabled => save(Object.fromEntries(widgets.map(widget => [widget.id, enabled])), enabled ? (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('All widgets turned on.', 'elementify-addons-for-elementor') : (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('All widgets turned off.', 'elementify-addons-for-elementor'));
  const activeCount = widgets.filter(widget => widget.enabled).length;
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
    className: "eae-widgets",
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
      className: "eae-section-head eae-section-head-row",
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("h2", {
          className: "eae-section-title",
          children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Widgets', 'elementify-addons-for-elementor')
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("p", {
          className: "eae-section-desc",
          children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Turn off the widgets you don’t use to remove them from the Elementor panel.', 'elementify-addons-for-elementor')
        })]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
        className: "eae-dash-actions",
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("span", {
          className: "eae-pill",
          children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.sprintf)(/* translators: 1: active widgets, 2: total widgets. */
          (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('%1$d of %2$d active', 'elementify-addons-for-elementor'), activeCount, widgets.length)
        }), canManage && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("button", {
          type: "button",
          className: "eae-btn eae-btn-ghost eae-btn-sm",
          disabled: saving,
          onClick: () => setAll(activeCount !== widgets.length),
          children: activeCount === widgets.length ? (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Turn all off', 'elementify-addons-for-elementor') : (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Turn all on', 'elementify-addons-for-elementor')
        })]
      })]
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("ul", {
      className: "eae-module-grid",
      children: widgets.map(widget => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("li", {
        className: `eae-module ${widget.enabled ? 'is-on' : 'is-off'}`,
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
          className: "eae-module-top",
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("span", {
            className: "eae-icon-tile",
            "aria-hidden": "true",
            children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("i", {
              className: widget.icon
            })
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_components_Switch__WEBPACK_IMPORTED_MODULE_3__["default"], {
            checked: widget.enabled,
            disabled: !canManage || saving,
            label: widget.label,
            onChange: enabled => toggle(widget, enabled)
          })]
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("h3", {
          className: "eae-module-title",
          children: widget.label
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("p", {
          className: "eae-module-desc",
          children: widget.description
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("div", {
          className: "eae-module-foot",
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("span", {
            className: `eae-status ${widget.enabled ? 'is-active' : ''}`,
            children: widget.enabled ? (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Active', 'elementify-addons-for-elementor') : (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Inactive', 'elementify-addons-for-elementor')
          })
        })]
      }, widget.id))
    })]
  });
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (Widgets);

/***/ }),

/***/ "@wordpress/api-fetch":
/*!**********************************!*\
  !*** external ["wp","apiFetch"] ***!
  \**********************************/
/***/ ((module) => {

module.exports = window["wp"]["apiFetch"];

/***/ }),

/***/ "@wordpress/components":
/*!************************************!*\
  !*** external ["wp","components"] ***!
  \************************************/
/***/ ((module) => {

module.exports = window["wp"]["components"];

/***/ }),

/***/ "@wordpress/element":
/*!*********************************!*\
  !*** external ["wp","element"] ***!
  \*********************************/
/***/ ((module) => {

module.exports = window["wp"]["element"];

/***/ }),

/***/ "@wordpress/i18n":
/*!******************************!*\
  !*** external ["wp","i18n"] ***!
  \******************************/
/***/ ((module) => {

module.exports = window["wp"]["i18n"];

/***/ }),

/***/ "react/jsx-runtime":
/*!**********************************!*\
  !*** external "ReactJSXRuntime" ***!
  \**********************************/
/***/ ((module) => {

module.exports = window["ReactJSXRuntime"];

/***/ })

/******/ 	});
/************************************************************************/
/******/ 	// The module cache
/******/ 	var __webpack_module_cache__ = {};
/******/ 	
/******/ 	// The require function
/******/ 	function __webpack_require__(moduleId) {
/******/ 		// Check if module is in cache
/******/ 		var cachedModule = __webpack_module_cache__[moduleId];
/******/ 		if (cachedModule !== undefined) {
/******/ 			return cachedModule.exports;
/******/ 		}
/******/ 		// Create a new module (and put it into the cache)
/******/ 		var module = __webpack_module_cache__[moduleId] = {
/******/ 			// no module.id needed
/******/ 			// no module.loaded needed
/******/ 			exports: {}
/******/ 		};
/******/ 	
/******/ 		// Execute the module function
/******/ 		__webpack_modules__[moduleId](module, module.exports, __webpack_require__);
/******/ 	
/******/ 		// Return the exports of the module
/******/ 		return module.exports;
/******/ 	}
/******/ 	
/************************************************************************/
/******/ 	/* webpack/runtime/compat get default export */
/******/ 	(() => {
/******/ 		// getDefaultExport function for compatibility with non-harmony modules
/******/ 		__webpack_require__.n = (module) => {
/******/ 			var getter = module && module.__esModule ?
/******/ 				() => (module['default']) :
/******/ 				() => (module);
/******/ 			__webpack_require__.d(getter, { a: getter });
/******/ 			return getter;
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/define property getters */
/******/ 	(() => {
/******/ 		// define getter functions for harmony exports
/******/ 		__webpack_require__.d = (exports, definition) => {
/******/ 			for(var key in definition) {
/******/ 				if(__webpack_require__.o(definition, key) && !__webpack_require__.o(exports, key)) {
/******/ 					Object.defineProperty(exports, key, { enumerable: true, get: definition[key] });
/******/ 				}
/******/ 			}
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/hasOwnProperty shorthand */
/******/ 	(() => {
/******/ 		__webpack_require__.o = (obj, prop) => (Object.prototype.hasOwnProperty.call(obj, prop))
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/make namespace object */
/******/ 	(() => {
/******/ 		// define __esModule on exports
/******/ 		__webpack_require__.r = (exports) => {
/******/ 			if(typeof Symbol !== 'undefined' && Symbol.toStringTag) {
/******/ 				Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' });
/******/ 			}
/******/ 			Object.defineProperty(exports, '__esModule', { value: true });
/******/ 		};
/******/ 	})();
/******/ 	
/************************************************************************/
var __webpack_exports__ = {};
// This entry needs to be wrapped in an IIFE because it needs to be isolated against other modules in the chunk.
(() => {
/*!********************************!*\
  !*** ./assets/src/js/admin.js ***!
  \********************************/
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @wordpress/element */ "@wordpress/element");
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_wordpress_element__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _admin_App__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./admin/App */ "./assets/src/js/admin/App.jsx");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! react/jsx-runtime */ "react/jsx-runtime");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__);
/**
 * Elementify Addons dashboard (Elementify Addons → Dashboard).
 *
 * Data comes from ElementifyAddons\Modules\Settings\Dashboard, as
 * `window.ElementifyAddonsLocalize.dashboard`. Styles are built separately
 * from assets/src/css/admin.css.
 */



document.addEventListener('DOMContentLoaded', () => {
  const localize = window.ElementifyAddonsLocalize || {};
  const target = document.getElementById(localize.root_id || 'elementify-addons-for-elementor');
  if (target) {
    (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.createRoot)(target).render(/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_admin_App__WEBPACK_IMPORTED_MODULE_1__["default"], {
      data: localize.dashboard || {}
    }));
  }
});
})();

/******/ })()
;
//# sourceMappingURL=admin.js.map