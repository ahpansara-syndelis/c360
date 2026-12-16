# Present · metric availability and access requests (prototype policy)

Updated 2026-12-07 · DEV `933bb4aad01a0d61cfdb29b40ac75033` · PROD `351eb5abaaa218d867ed8de6a7561f1b` (unchanged, release `20261207T101526Z-standalone-presentation-checkpoint`).

## Native policy vs the DEV demo policy

| | Native (product baseline, PROD) | DEV demo override |
|---|---|---|
| Sales · District manager (`sales.dm`) | 10 of 11 open; CLV locked (no `mg` margin class) | **8 of 11 open**; CLV (native), **Pricing** and **Reliability** (demo) locked |
| Other profiles | `PRS_ROLES[].has` | Unchanged. Checked: Sales leadership 11/11, Systems engineer 5/11 |
| Kentworth P-002 decks (account / multi / territory, full) | 19 / 19 / 18 | 17 / 17 / 16 (brief stays 9 / 9 / 9) |

The demo locks are a **prototype restriction to show the locked state and the request flow**. They are not a company RBAC decision. The production project must not copy them as policy.

## How the demo lock is applied (`presentation-src/layers/pwlc-script.js`, `installPolicy`)

- **One source.** `prsHasFor(role, ex)` is wrapped. Everything else reads it: `prsAccess`, `prsAcc`, `prsTabAccess` and `prsDeck`, and through them the welcome count, the Dossier L2/L3, the native Metrics setup, prebuilt presets, saved-presentation replay, the stage, the portfolio columns and the thumbnail cache key. The `role.has` objects are not edited.
- For a demo-locked metric, its `need` and `alt` classes are zeroed on that metric's slide. A class that **only** a demo-locked metric needs is withheld across the whole profile, so no other slide can show it. It is computed from `PRS_EX`; today that is `px`, which hides the Bookings slide's "Median discount". `ib` stays, because Fleet, Lifecycle and Capacity need it.
- The cover's figure row reads `M.rel` directly when `has.ib` is held. For a demo-locked Reliability, the cover is drawn from a view of the model with `rel` masked.
- `prsSees` (people on a share or alert) applies the same locks to a person whose profile is `sales.dm`.
- A native grant cannot lift a demo lock: the wrapper zeroes the classes after the native grant step, and `prsApprove` is a no-op for demo-locked metrics.
- The policy is installed before Present first renders, and `PRS.cache` is cleared. The snapshot facts cache is keyed by the access signature. No data rebuild.
- `window.__pwlc.demoAccess` exposes `{kind: 'dev-prototype-demo', locks, withheld(role)}` for verifiers.

## UI

- **Your access** (welcome): native heading `n of 11 metrics are open to you.`, then **Available** chips, then **Locked** chips. Under the chips, a demo note: "Pricing and Reliability are locked for this demo profile only: a prototype restriction, not company access policy." Then one **Request access** button. Removed: the native area-card grid (the Dossier carries the numbers), the blue role lead and its duplicated count, the "Open / On request" legend, and every Requested / Simulate approval state.
- **Request form** (opened by Request access on the welcome, or by any native Request entry: Metrics setup, the lens, the stage poster). Every locked metric goes through `prsAsk`, which is wrapped. It opens a native layer (`prsLayerOpen`): a centred dialog with `role="dialog"` and `aria-modal`, a scrim, Esc to close, Tab kept inside, and focus returned to the trigger.
  - Context line: account · "as" role.
  - **Metric**: required select listing only the currently locked native metrics. It is preselected when the form is opened from a specific metric's request (for example Reliability in Metrics setup).
  - **Why do you need access?**: required textarea, `maxlength` 600, with a live count.
  - Note: "Prototype · recorded in this browser, not delivered".
  - **Send request** stays disabled until a metric is chosen and the trimmed reason is not empty.
- **On send**: the entry `{account, person, role, metric, reason, at, delivered:false}` is stored under localStorage `pwar-access-requests-v1`, keyed `account|person|role|metric`, wrapped in try/catch. If storage is blocked, it is kept in memory for the session and the note says so. Nothing goes to the network or by email, and the page never says an admin received it. The confirmation reads "Request recorded · <Metric> stays locked. Nothing was sent: no admin has received this request." Counts, lists, `PRS.req`, selection, depth and role do not change. All user text goes in as text nodes, never `innerHTML`.
- The snapshot's **Request in Your access** link (Dossier L3) scrolls to and focuses the Request access button. It does not change pick, depth or role.
- The plate wording for a fully locked area is now "… is/are locked". "On request" and "requested" no longer appear anywhere.

## Verification

`python3 preview_metric_access.py` (DEV, file://, real clicks, synthetic reason text) writes `qa-evidence/metric-access.json` and two sheets.
- `verify_present_workflow.py` picks its expected counts from `__pwlc.demoAccess`: DEV is labelled `dev-role-demo` (17/9/17/9/16/9), and PROD or any page without the flag stays `product-baseline` (19/9/19/9/18/9).
- Not run: the 83/70 account and role sweep, and the P-010 / P-008 accounts.

## Limits

- This is front-end prototype state only. It is not secure authorization, and no request is ever delivered.
- Recorded requests are not listed back in the UI. `__pwlc.requests.list()` returns them without the reason text, for tests.
- This labelled demo behavior is included in the approved9Dec checkpoint. It is still not company policy or backend authorization; future changes require approval before local PROD promotion.
