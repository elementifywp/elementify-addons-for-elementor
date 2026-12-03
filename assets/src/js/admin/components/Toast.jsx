/**
 * Transient status message, announced to screen readers.
 */
import { useEffect } from '@wordpress/element';

const Toast = ({ message, status, onDone }) => {
	useEffect(() => {
		const timer = setTimeout(onDone, 4000);

		return () => clearTimeout(timer);
	}, [onDone]);

	return (
		<div
			className={`eae-toast is-${status}`}
			role={status === 'error' ? 'alert' : 'status'}
		>
			{message}
		</div>
	);
};

export default Toast;
