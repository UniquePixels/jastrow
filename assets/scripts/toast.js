/**
 * Toast notifications.
 *
 * Exposes window.toast.create(message, options). Each toast is also sent
 * to the screen reader announcer, so callers must not announce it again.
 *
 * The stack is a manual popover so it sits in the browser's top layer,
 * above an open <wa-dialog> (the share buttons live inside dialogs).
 */
(() => {
	let stack = null;

	const getStack = () => {
		if (!stack) {
			stack = document.createElement('div');
			stack.className = 'toast-stack';
			stack.setAttribute('role', 'region');
			stack.setAttribute('aria-label', 'Notifications');
			if ('popover' in HTMLElement.prototype) {
				stack.setAttribute('popover', 'manual');
			}
			document.body.appendChild(stack);
		}
		return stack;
	};

	/** Re-open the popover so it is above any dialog opened since. */
	const raiseStack = () => {
		if (!stack.hasAttribute('popover')) {
			return;
		}
		if (stack.matches(':popover-open')) {
			stack.hidePopover();
		}
		stack.showPopover();
	};

	const removeToast = (item) => {
		item.remove();
		if (
			stack.childElementCount === 0 &&
			stack.hasAttribute('popover') &&
			stack.matches(':popover-open')
		) {
			stack.hidePopover();
		}
	};

	/**
	 * Show a toast.
	 * @param {string} message - Text to show and announce
	 * @param {object} [options]
	 * @param {'neutral'|'success'|'warning'|'danger'} [options.variant='neutral']
	 * @param {string} [options.icon] - Font Awesome icon name
	 * @param {number} [options.duration=5000] - Milliseconds before it closes; 0 keeps it open
	 * @returns {HTMLElement} The toast's content element; append extra controls to it
	 */
	const create = (
		message,
		{ variant = 'neutral', icon, duration = 5000 } = {},
	) => {
		const item = document.createElement('div');
		item.className = `toast-item toast-${variant}`;

		if (icon) {
			const iconElement = document.createElement('wa-icon');
			iconElement.setAttribute('name', icon);
			iconElement.className = 'toast-icon';
			item.appendChild(iconElement);
		}

		const content = document.createElement('div');
		content.className = 'toast-content';
		content.textContent = message;
		item.appendChild(content);

		const closeButton = document.createElement('button');
		closeButton.type = 'button';
		closeButton.className = 'toast-close';
		closeButton.setAttribute('aria-label', 'Dismiss notification');
		const closeIcon = document.createElement('wa-icon');
		closeIcon.setAttribute('name', 'xmark');
		closeButton.appendChild(closeIcon);
		closeButton.addEventListener('click', () => removeToast(item));
		item.appendChild(closeButton);

		getStack().appendChild(item);
		raiseStack();

		if (duration > 0) {
			let timer = setTimeout(() => removeToast(item), duration);
			const pause = () => clearTimeout(timer);
			const resume = () => {
				clearTimeout(timer);
				timer = setTimeout(() => removeToast(item), duration);
			};
			item.addEventListener('mouseenter', pause);
			item.addEventListener('mouseleave', resume);
			item.addEventListener('focusin', pause);
			item.addEventListener('focusout', resume);
		}

		const isUrgent = variant === 'danger' || variant === 'warning';
		window.announce?.(message, isUrgent ? 'assertive' : 'polite');

		return content;
	};

	window.toast = { create };
})();
