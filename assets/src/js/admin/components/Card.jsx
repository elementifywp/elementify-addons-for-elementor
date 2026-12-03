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
	as: Tag = 'section',
}) => (
	<Tag className={`eae-card ${className}`}>
		{(title || action) && (
			<div className="eae-card-head">
				<div>
					{title && <h2 className="eae-card-title">{title}</h2>}
					{description && (
						<p className="eae-card-desc">{description}</p>
					)}
				</div>
				{action}
			</div>
		)}
		{children}
	</Tag>
);

export default Card;
