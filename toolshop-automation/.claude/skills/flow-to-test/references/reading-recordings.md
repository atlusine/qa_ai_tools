# Reading a recording and a video

## The two sources answer different questions

| Source | Tells you | Doesn't tell you |
| --- | --- | --- |
| Recorder JSON | **What was clicked or typed**, in order, with selectors (`data-test`, aria name, text) | What the user meant: a click may be an action or a text selection |
| Video | **What was selected or highlighted**, what appeared (toasts, errors, badges), timestamps | Selectors |

Use both. The JSON gives the order and the targets; the video decides the meaning. Match them by order: the JSON has no timestamps.

## Step 1: summarize the JSON

```bash
node .claude/skills/flow-to-test/scripts/summarize_recording.js "<recording.json>"
```

It collapses repeated clicks and labels each row:

| Kind | Meaning | Becomes |
| --- | --- | --- |
| `NAVIGATE` | page open | `open_*` method |
| `NAVIGATE-BY-CARD` | click on a product card image | `open_product(name)` (by name, never by id) |
| `ACTION`, `ACTION x2` | button, link, checkbox, icon inside a control | an action method; `x2` = two clicks |
| `FOCUS` | click into a field | nothing; the value comes from the next `INPUT` |
| `INPUT` | typed value (passwords masked) | a `type_`/`fill` step with data from `beforeAll` or `users.js` |
| `SELECT-TEXT` | click/double-click on text | an assertion, **confirmed in the video** |
| `IMAGE` | selected image | `assert_image_loaded`, not a click |
| `IMAGE+NAVIGATION` | image click that navigated (logo) | assert it is displayed, then navigate with `open_*` |
| `NOISE` | click on a container or empty space | usually the start or end of a text selection: check the video for what got highlighted |
| `CHECK-VIDEO` | the script can't tell | decide from the video |

Treat every **Warning** it prints (shared-account login, repeated attempts, generated ids) as a required decision in the flow doc.

The labels are heuristics. If the video disagrees, the video wins, and the doc says so.

## Step 2: read the video

```bash
S=.claude/skills/flow-to-test/scripts/video_frames.js
node $S --video "<file>" --info                                   # duration, size
node $S --video "<file>" --out "<scratch dir>" --every 4          # 2x2 contact sheets, time-stamped
node $S --video "<file>" --out "<scratch dir>" --at 44,98,104.5   # full frames to read selections exactly
```

- Write frames to the session scratchpad, never into the repo.
- Read **every** contact sheet. Then take `--at` frames wherever text is highlighted, a toast or error appears, or a badge or counter changes. Contact sheets are too small to copy text from.
- The script decodes in Google Chrome (`channel: "chrome"`). If Chrome is missing, it says so. Then use a full `ffmpeg` build if one exists, or continue with the JSON only and mark every selection in the doc as "not confirmed: video unreadable".

What to record from each frame:

| You see | Record |
| --- | --- |
| Blue-highlighted text | an assertion: the element and its exact text (re-read it from the DOM later) |
| Highlighted image | an image-loaded check |
| Toast, alert, inline error | an assertion of the exact message |
| Counter or badge change (cart 1 → 4) | an assertion |
| URL bar change | a page or route assertion |
| A result the app shouldn't produce (lockout, 500, wrong total) | a finding: flag it, don't encode it as expected |
| Cursor resting on names or prices, **nothing highlighted** | the user is checking them: an assertion of the property (order, range), marked "not selected" |
| A slider handle at a new value | the step's value (the JSON only says "click ngx-slider"; the video gives the number) |

### When nothing is highlighted

Some recordings (the sorting + price range flow, `example-sorting-price-range-flow.md`) have no selection at all. The user changes a control, then moves the cursor over the result. Then:

1. Take `--at` frames right **after** each control change: they show the new handle value, the dropdown text and the first cards.
2. The assertion is the property the user is checking (sorted A→Z, every price inside the range), not the exact product list. The catalog is shared and changes.
3. Note the first products and prices seen in the doc as *observed on <date>*, for whoever debugs it later.

### Drags in the JSON

A drag is recorded as a `click` on the handle (`aria/ngx-slider`, `aria/ngx-slider-max`), often followed by a `NOISE` click on a container (`app-overview > div`, `app-root`) where the mouse was released. Treat the pair as **one** step: set the handle to the value the video shows after it. If the video shows intermediate values (100 → 131 → 99), only the final value is the step.

## Step 3: decide the test boundaries

- **Excluded**: steps that would harm shared state (wrong passwords on demo accounts, profile changes). Write them in the doc's *Recorded but not automated* table with the observed result and the reason.
- **End point**: the last step that can be automated safely. Example: stop at "Sign-in step shown" when the recorded login was a failure on a shared account.
- **Split**: cut the flow into logical parts, one `test()` per part (see *Splitting a flow* in `SKILL.md`). Each test sets up its own state through `open_*` or a `flows/` method; none depends on another.
