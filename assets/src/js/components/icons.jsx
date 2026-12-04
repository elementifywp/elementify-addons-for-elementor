/**
 * Outline icons for the template library.
 *
 * Drawn on a 24px grid with a 1.75px rounded stroke. They carry the
 * `eae-lib-svg` class: WordPress button styles fill every SVG, which turns
 * outline icons into solid shapes, so editor.scss resets fill and stroke
 * for this class.
 */

const Svg = ({ children, ...props }) => (
	<svg
		className="eae-lib-svg"
		viewBox="0 0 24 24"
		width="20"
		height="20"
		fill="none"
		stroke="currentColor"
		strokeWidth="1.75"
		strokeLinecap="round"
		strokeLinejoin="round"
		aria-hidden="true"
		focusable="false"
		{...props}
	>
		{children}
	</svg>
);

export const IconRefresh = () => (
	<Svg>
		<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3L19.5 9" />
		<path d="M19.5 4.5V9H15" />
	</Svg>
);

export const IconClose = () => (
	<Svg>
		<path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />
	</Svg>
);

export const IconBack = () => (
	<Svg>
		<path d="M14.5 6l-6 6 6 6" />
	</Svg>
);

export const IconEye = () => (
	<Svg>
		<path d="M2.75 12S6.25 5.75 12 5.75 21.25 12 21.25 12 17.75 18.25 12 18.25 2.75 12 2.75 12Z" />
		<circle cx="12" cy="12" r="2.75" />
	</Svg>
);

export const IconImport = () => (
	<Svg>
		<path d="M12 4v10.5" />
		<path d="M7.75 10.25 12 14.5l4.25-4.25" />
		<path d="M5 19.25h14" />
	</Svg>
);

export const IconBlocks = () => (
	<Svg>
		<rect x="4" y="4" width="6.5" height="6.5" rx="1.5" />
		<rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" />
		<rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" />
		<rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" />
	</Svg>
);

export const IconPages = () => (
	<Svg>
		<rect x="4" y="3.5" width="16" height="17" rx="2" />
		<path d="M4 9h16M10 9v11.5" />
	</Svg>
);

export const IconDesktop = () => (
	<Svg>
		<rect x="3" y="4.5" width="18" height="12" rx="2" />
		<path d="M9 20h6M12 16.5V20" />
	</Svg>
);

export const IconTablet = () => (
	<Svg>
		<rect x="5" y="3" width="14" height="18" rx="2.5" />
		<path d="M11 17.75h2" />
	</Svg>
);

export const IconMobile = () => (
	<Svg>
		<rect x="7" y="3" width="10" height="18" rx="2.5" />
		<path d="M11 17.75h2" />
	</Svg>
);

export const IconImage = () => (
	<Svg>
		<rect x="3.5" y="4.5" width="17" height="15" rx="2" />
		<circle cx="9" cy="10" r="1.5" />
		<path d="M20.5 15.5 16 11l-8.5 8.5" />
	</Svg>
);

export const IconEmpty = () => (
	<Svg>
		<path d="M3.5 13.5h4.75l1.5 2.5h4.5l1.5-2.5h4.75" />
		<path d="M6 5h12l2.5 8.5v4.75A1.75 1.75 0 0 1 18.75 20H5.25A1.75 1.75 0 0 1 3.5 18.25V13.5Z" />
	</Svg>
);

export const IconStar = () => (
	<Svg className="eae-lib-svg is-solid" fill="currentColor" strokeWidth="1.5">
		<path d="m12 3.75 2.5 5.1 5.6.8-4.05 3.95.95 5.6L12 16.55 6.95 19.2l.95-5.6L3.9 9.65l5.6-.8Z" />
	</Svg>
);
