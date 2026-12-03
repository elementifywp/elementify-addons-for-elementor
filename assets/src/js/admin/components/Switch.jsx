/**
 * Accessible on/off switch.
 * @param {Object}   root0
 * @param {boolean}  root0.checked
 * @param {boolean}  root0.disabled
 * @param {string}   root0.label
 * @param {Function} root0.onChange
 */
const Switch = ({ checked, disabled, label, onChange }) => (
	<button
		type="button"
		role="switch"
		aria-checked={checked}
		aria-label={label}
		disabled={disabled}
		className="eae-switch"
		onClick={() => onChange(!checked)}
	>
		<span className="eae-switch-thumb" aria-hidden="true" />
	</button>
);

export default Switch;
