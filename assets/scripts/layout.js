/**
 * Page shell behaviour: the mobile navigation drawer.
 *
 * At 920px and wider the three navigation blocks sit in the sidebar
 * (.app-menu). Below that the sidebar is hidden by styles.css and the
 * blocks move into the <wa-drawer>, which any [data-toggle-nav] button
 * opens. The 920px here must match the media queries in styles.css.
 */
document.addEventListener('DOMContentLoaded', () => {
	const menu = document.querySelector('.app-menu');
	const drawer = document.querySelector('.navigation-drawer');
	if (!(menu && drawer)) {
		return;
	}

	// [element, the drawer slot it takes on mobile]
	const blocks = [
		[document.querySelector('.app-nav-header'), 'label'],
		[document.querySelector('.app-nav'), null],
		[document.querySelector('.app-nav-footer'), 'footer'],
	].filter(([element]) => element);

	const mobileQuery = window.matchMedia('(max-width: 919.98px)');

	const placeNavigation = () => {
		const isMobile = mobileQuery.matches;
		if (!isMobile) {
			drawer.open = false;
		}
		for (const [element, drawerSlot] of blocks) {
			if (isMobile && drawerSlot) {
				element.setAttribute('slot', drawerSlot);
			} else {
				element.removeAttribute('slot');
			}
			(isMobile ? drawer : menu).appendChild(element);
		}
	};

	// The sidebar sticks just below the banner and header, whose height
	// changes when the banner is dismissed or the header wraps.
	const top = document.querySelector('.app-top');
	if (top) {
		new ResizeObserver(() => {
			document.documentElement.style.setProperty(
				'--app-top-height',
				`${top.offsetHeight}px`,
			);
		}).observe(top);
	}

	placeNavigation();
	mobileQuery.addEventListener('change', placeNavigation);

	document.addEventListener('click', (event) => {
		const toggle = event.target.closest?.('[data-toggle-nav]');
		if (toggle && mobileQuery.matches) {
			event.preventDefault();
			drawer.open = !drawer.open;
		}
	});
});
