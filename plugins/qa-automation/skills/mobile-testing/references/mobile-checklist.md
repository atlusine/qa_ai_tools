# Mobile Checklist

Add the checks that are relevant to the scope as extra test cases. Do not add all of them blindly.

## Layout and responsiveness

- No horizontal scroll on the page (`document.documentElement.scrollWidth <= window.innerWidth`)
- No text or element is cut off, overlapping or hidden behind sticky headers/footers
- Images and tables fit the viewport or scroll inside their own container
- Font size is readable without zooming (body text ≥ 16px is the common guideline)
- Landscape orientation: layout still usable (resize the viewport to the device's landscape size)

## Touch and interaction

- Tap targets are big enough to hit (≥ 44×44 px guideline) and not too close together
- Navigation: hamburger / mobile menu opens, closes, and every link works
- No action depends on hover only (tooltips, dropdowns, menus)
- Modals and dialogs fit the screen and can be closed
- Dropdowns, date pickers and select fields open and allow a choice

## Forms

- Correct input types (email, tel, number) so the right keyboard would open
- Field labels and error messages visible and not hidden by the layout
- Form can be submitted and the result is visible without guessing where to scroll

## Errors

- No console errors on page load or during the flow
- No failed (4xx/5xx) network requests during the flow, unless expected

## Emulation limits — always list under "Not tested"

These cannot be verified with Playwright emulation. List them in the coverage report so nobody assumes they were tested:

- Real device hardware and performance (CPU, memory, battery, real network)
- Real iOS Safari / Android Chrome — emulation uses the browser engine on a desktop computer
- Native apps, push notifications, camera, GPS, biometrics, app permissions
- OS gestures (swipe back, pinch-to-zoom, pull-to-refresh behaviour of the real browser)
- The real on-screen keyboard covering content
- Screen readers (VoiceOver / TalkBack)
