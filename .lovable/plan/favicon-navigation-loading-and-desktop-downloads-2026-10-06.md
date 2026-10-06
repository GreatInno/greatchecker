# Favicon, Navigation Loading, and Desktop Downloads

## Implementation
- Rebuild the browser favicon from the existing logo mark so it reads clearly at tab-icon size, and keep the animated favicon frames compatible with browsers.
- Make the existing global top-edge navigation progress indicator clearly visible and synchronized with the favicon's minimum display time and route/hash completion.
- Add a secure Electron desktop wrapper for the existing hosted GREAT Media Checker, with Windows, macOS, and Linux packages; keep the site’s current account, analysis, and server features on the existing hosted app.
- Replace the desktop “Coming soon” labels with real platform download options only when matching packages are available; keep mobile stores marked as unreleased.
- Record the desktop-wrapper hosting choice in AGENTS.md and update roadmap.md.

## Verification
- Confirm favicon artwork and animation assets are legible, and exercise internal-link and hash navigation in the preview.
- Build and package the desktop targets, inspect the generated artifacts, and verify each download link points to its matching package.
- Check current route metadata and the latest build diagnostics before completion.

## Technical details
- Electron opens the existing hosted application rather than trying to run TanStack server features from static files. The desktop app therefore requires an internet connection and preserves the existing hosted authentication and analysis workflows.
- Use Electron with context isolation enabled, Node integration disabled, and a restrictive navigation policy; do not expose private credentials in the packaged app.
