# Top Navigation Progress Line

## Implementation
- Extend the existing global navigation feedback so one shared controller starts both the favicon animation and progress line.
- Render a fixed, razor-thin progress line at the viewport’s top edge, above the site header.
- Trigger it immediately for same-origin route links and hash links across headers, footers, menus, sidebars, and page content.
- Animate quickly to a near-complete state while navigation is pending, then finish and fade out when routing or hash scrolling resolves.
- Keep completion synchronized with the favicon’s existing 550ms minimum display time.
- Prevent modified clicks, downloads, and external links from triggering it.
- Respect reduced-motion preferences while preserving immediate status feedback.

## Verification
- Check route-link and hash-link behavior in the browser.
- Confirm the line starts immediately, finishes without lingering, and does not block interaction.
- Confirm the application builds without errors.
