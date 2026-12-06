# Test Run Report Template

Save as `mobile-test-runs/<YYYY-MM-DD>-<area>/report.md`.

```markdown
# Mobile Test Run — <Area>

| | |
|---|---|
| **Date** | <YYYY-MM-DD> |
| **App URL** | <url> |
| **Environment** | dev / staging / prod |
| **Devices** | iPhone 15 (WebKit, emulated), Pixel 7 (Chrome, emulated) |
| **Scope source** | <requirement / ticket / instruction from the user> |
| **Verdict** | ✅ Passed / ❌ Failed / ⚠️ Incomplete |

Verdict rules: **Failed** if any case fails; **Incomplete** if nothing fails but any planned case is Blocked or Not run; **Passed** only if every planned case passed on every planned device.

## Summary

| Device | Pass | Fail | Blocked | Not run | Total |
|--------|------|------|---------|---------|-------|
| iPhone 15 | | | | | |
| Pixel 7 | | | | | |

## Results

| ID | Test case | Priority | iPhone 15 | Pixel 7 | Evidence / notes |
|----|-----------|----------|-----------|---------|------------------|
| MT01 | Verify … when … | High | ✅ Pass | ❌ Fail | `pixel7-MT01-fail.png` — <one line: actual result> |

Status icons: ✅ Pass · ❌ Fail · ⛔ Blocked · ⏭️ Not run

## Failures

| ID | Device(s) | Bug draft title | Severity | Bug status |
|----|-----------|-----------------|----------|------------|
| MT01 | Pixel 7 | [UI] … | Minor | Draft — awaiting approval |

## Coverage

### Tested
- <feature / flow / check> — <which cases, which devices>

### Not tested
| Item | Reason |
|------|--------|
| <scope item that was not executed> | <out of scope / blocked by … / no test data / …> |
| Real devices and real mobile browsers | Emulation only (see mobile checklist) |

### Risks and recommendations
- <areas that need manual testing on a real device, or follow-up>
```
