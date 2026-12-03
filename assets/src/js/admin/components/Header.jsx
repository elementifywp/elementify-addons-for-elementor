/**
 * Product bar: identity on the left, primary actions on the right, tabs
 * underneath (passed as children).
 */
import { __, sprintf } from '@wordpress/i18n';
import { Dashicon } from '@wordpress/components';

const Header = ({ product, children }) => (
	<header className="eae-dash-header">
		<div className="eae-dash-header-inner">
			<div className="eae-dash-brand">
				<h1 className="eae-dash-title">
					{product.logo && (
						<img src={product.logo} alt="" width="32" height="32" />
					)}
					{product.name}
				</h1>
				{product.version && (
					<span className="eae-dash-version">
						{sprintf(
							/* translators: %s: plugin version number. */
							__('v%s', 'elementify-addons-for-elementor'),
							product.version
						)}
					</span>
				)}
			</div>
			<div className="eae-dash-actions">
				{product.docsUrl && (
					<a
						className="eae-btn eae-btn-ghost"
						href={product.docsUrl}
						target="_blank"
						rel="noreferrer"
					>
						<Dashicon icon="book" />
						{__('Documentation', 'elementify-addons-for-elementor')}
						<span className="screen-reader-text">
							{__(
								'(opens in a new tab)',
								'elementify-addons-for-elementor'
							)}
						</span>
					</a>
				)}
				{product.newPageUrl && (
					<a
						className="eae-btn eae-btn-primary"
						href={product.newPageUrl}
					>
						<Dashicon icon="edit-page" />
						{__('Build a Page', 'elementify-addons-for-elementor')}
					</a>
				)}
			</div>
		</div>
		<div className="eae-dash-header-inner eae-dash-header-tabs">
			{children}
		</div>
	</header>
);

export default Header;
