/**
 * Dashboard shell: product bar, tab navigation and the active screen.
 * The active tab is mirrored in the URL (`&tab=`) so it survives reloads
 * and can be linked to.
 */
import { useCallback, useEffect, useRef, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import Header from './components/Header';
import Toast from './components/Toast';
import Home from './screens/Home';
import Widgets from './screens/Widgets';
import Settings from './screens/Settings';
import { hasSettings } from './registry';

const BASE_TABS = [
	{
		id: 'home',
		label: __('Home', 'elementify-addons-for-elementor'),
		Screen: Home,
	},
	{
		id: 'widgets',
		label: __('Widgets', 'elementify-addons-for-elementor'),
		Screen: Widgets,
	},
];

const SETTINGS_TAB = {
	id: 'settings',
	label: __('Settings', 'elementify-addons-for-elementor'),
	Screen: Settings,
};

const initialTab = (tabs) => {
	const tab = new URLSearchParams(window.location.search).get('tab');

	if (tabs.some((item) => item.id === tab)) {
		return tab;
	}

	// Links from 1.0.x used the hash router: #/settings/widgets.
	return window.location.hash.startsWith('#/settings') ? 'widgets' : 'home';
};

const App = ({ data }) => {
	const [tabs] = useState(() =>
		hasSettings(data) ? [...BASE_TABS, SETTINGS_TAB] : BASE_TABS
	);
	const [active, setActive] = useState(() => initialTab(tabs));
	const [toast, setToast] = useState(null);
	const tabRefs = useRef({});

	useEffect(() => {
		const url = new URL(window.location.href);

		url.searchParams.set('tab', active);
		url.hash = '';
		window.history.replaceState(null, '', url);
	}, [active]);

	const notify = useCallback(
		(message, status = 'success') =>
			setToast({ message, status, id: Date.now() }),
		[]
	);

	// Arrow keys move between tabs (WAI-ARIA tabs pattern).
	const onKeyDown = (event) => {
		const index = tabs.findIndex((tab) => tab.id === active);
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

	const { Screen } = tabs.find((tab) => tab.id === active);

	return (
		<div className="eae-dash">
			<Header product={data.product || {}}>
				<div
					className="eae-dash-tabs"
					role="tablist"
					aria-label={__(
						'Dashboard sections',
						'elementify-addons-for-elementor'
					)}
				>
					{tabs.map((tab) => (
						<button
							key={tab.id}
							ref={(node) => (tabRefs.current[tab.id] = node)}
							type="button"
							role="tab"
							id={`eae-tab-${tab.id}`}
							aria-selected={active === tab.id}
							aria-controls={`eae-panel-${tab.id}`}
							tabIndex={active === tab.id ? 0 : -1}
							className="eae-dash-tab"
							onClick={() => setActive(tab.id)}
							onKeyDown={onKeyDown}
						>
							{tab.label}
						</button>
					))}
				</div>
			</Header>

			<main
				className="eae-dash-main"
				role="tabpanel"
				id={`eae-panel-${active}`}
				aria-labelledby={`eae-tab-${active}`}
				tabIndex={0}
			>
				<Screen data={data} notify={notify} goTo={setActive} />
			</main>

			{toast && (
				<Toast
					key={toast.id}
					{...toast}
					onDone={() => setToast(null)}
				/>
			)}
		</div>
	);
};

export default App;
