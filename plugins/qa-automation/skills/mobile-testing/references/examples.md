# Worked Example

## User request

> Do mobile testing of product search on https://practicesoftwaretesting.com (prod demo). No login needed.

## 1. Scope

- Product search from the home page: search by name, no results, clearing the search
- Devices: iPhone 15 and Pixel 7
- Out of scope: filters, cart, checkout, logged-in features

## 3. Test plan

| ID | Title | Priority | Devices |
|----|-------|----------|---------|
| MT01 | Verify matching products are shown when searching for `pliers` | High | Both |
| MT02 | Verify "no results" message is shown when searching for `zzzz` | Medium | Both |
| MT03 | Verify all products are shown again when the search is reset | Medium | Both |
| MT04 | Verify page has no horizontal scroll on the search results page | Medium | Both |
| MT05 | Verify search field and button are fully visible and tappable | Low | Both |

## 6. Report (excerpt)

| Device | Pass | Fail | Blocked | Not run | Total |
|--------|------|------|---------|---------|-------|
| iPhone 15 | 4 | 1 | 0 | 0 | 5 |
| Pixel 7 | 4 | 1 | 0 | 0 | 5 |

| ID | Test case | Priority | iPhone 15 | Pixel 7 | Evidence / notes |
|----|-----------|----------|-----------|---------|------------------|
| MT01 | Verify matching products are shown when searching for `pliers` | High | ✅ Pass | ✅ Pass | 7 products, all names contain "Pliers" |
| MT02 | Verify "no results" message is shown when searching for `zzzz` | Medium | ✅ Pass | ✅ Pass | Text `There are no products found.` |
| MT03 | Verify all products are shown again when the search is reset | Medium | ✅ Pass | ✅ Pass | |
| MT04 | Verify page has no horizontal scroll on the search results page | Medium | ❌ Fail | ❌ Fail | `iphone15-MT04-fail.png` — scrollWidth 412 > innerWidth 393 |
| MT05 | Verify search field and button are fully visible and tappable | Low | ✅ Pass | ✅ Pass | |

> The MT04 failure is illustrative: it shows how a failure is recorded, not a known bug of the app.

### Not tested

| Item | Reason |
|------|--------|
| Search filters and sorting | Out of scope |
| Search on a real iPhone / Android phone | Emulation only |
| On-screen keyboard covering results | Cannot be emulated |

## 7–8. Bug draft and approval

The same layout bug on both devices becomes **one** bug draft with both devices under Environment, in the `bug-report` Jira format:

> **[UI] Search results: page scrolls horizontally when viewed on a 393px-wide mobile screen**
> *(bug type `UI` proposed by the agent — please confirm)*
>
> …full draft…
>
> Do you approve creating this bug?
