# Sentinel and Present · project background

Prepared **2026-12-11** for a completely new thread with no prior conversation. Read this before the implementation/decision history. The wider-project facts below come from the project context/status and the Present product guide; intended usage is not a claim that this prototype is deployed.

## 1. What Sentinel is

**Sentinel is Everpure's customer-360 application.** It brings a customer account's identity, commercial relationship, installed storage estate and service history into one connected account view. The original workspace is under a PureStorage/Sentinel project directory; current presentation branding is Everpure.

Instead of looking at isolated operational reports, an account team should be able to understand the whole relationship: who the account is, its health/context, what it has bought, what may renew or close next, which storage systems it operates and what service issues are recorded. Figures need their native source, period, unit and role/audience context—not unsupported advice.

The principal domains represented in the prototype are:

| Domain | What it covers |
|---|---|
| Overview / Company | Account identity/firmographics, relationship context, account health and company story |
| Finance / Financials | Bookings, renewals and modelled customer lifetime value (CLV) |
| Deals | Open pipeline, pricing/discounts and decided-bid win/loss |
| Install base | Installed fleet, lifecycle/support expiry, capacity and reliability |
| Service | Cases, escalations and recorded response/outcome context |

The broader project has a separately maintained real application and data/backend stream. **This folder is not that application.** It is a self-contained presentation-only mockup/UX handoff, made from a working customer-360 HTML prototype with a fictional workbook. Approved UX can later be implemented/integrated into the real product through separately authorized work; never replace the real app wholesale with this HTML.

## 2. Who is intended to use it

The role/persona coverage is for internal account teams and leadership. These are intended workflow audiences, not a production authorization specification:

- **Sales/account teams:** account executives, district/regional managers and Sales leadership reviewing bookings, renewals, pipeline, pricing and customer relationship opportunities already recorded in native data.
- **Technical teams:** solution/system engineering and technical leadership understanding the deployed storage footprint, capacity, lifecycle and reliability evidence.
- **Customer-success/service teams:** customer-success managers and support/service stakeholders understanding account health, renewals, cases, escalations and service outcomes.
- **Finance/commercial stakeholders:** analysts/leaders reviewing commercial value and appropriately restricted margin-derived/modelled figures.
- **Executive leadership:** concise single-account, portfolio and territory reviews rather than reading every detailed tab in a meeting.

Customers may be the **audience of a deliberately restricted customer-facing review**, not unrestricted operators of the internal prototype. Customer-room and role gates must remain explicit. Mock profile switching and demo locks do not represent real company RBAC or secure backend authentication.

Typical intended meetings include account/business reviews, customer review conversations, sales/technical/service alignment and leadership portfolio/territory reviews. No user counts, rollout adoption or guaranteed business outcomes are asserted.

## 3. What Present is

**Present is Sentinel's presentation mode**, not a separate BI dashboard. It converts the same native account/register evidence into a coherent review deck while retaining drill-down to the detailed source tab.

A person opens a welcome with account snapshot/access context, chooses **Scope → Depth → Metrics**, then runs an audience stage. Scope can be one account, a group/portfolio or territory; depth is Full or Brief. Full normally gives a slide per selected metric and chapter dividers; Brief summarizes the selected domains. Native audience/profile choices decide what can be included.

The stage supports navigation/fullscreen, speaker notes/presenter tools, prominent Save/reuse, local comments/component tags and mock alert controls. Tooltips provide concise additional native detail. These prototype records are browser-local: no shared collaboration, real access-request delivery, notification evaluation or production auth backend is supplied.

**Tooltips are OFF by default** via the bottom stage switch. Turn them On before checking hover/focus detail. New Present opens start Off; On continues through normal slide/fullscreen navigation. Old-computer saved decks/comments/alerts/requests were not exported with source files.

## 4. The current task and why this folder exists

The user is redesigning **Present's slide visuals, setup/reuse and interactions** to a high-quality executive standard and is moving this work to a personal system/new Claude Code thread. This package preserves the latest editable work and enough background/decisions/source/QA for that thread to continue without guessing.

The design bar is premium and restrained—Apple × Linear × Bloomberg × McKinsey executive exhibit—with light Sentinel colours, correct Cell Form identity, native facts, meaningful motion and readable data. Not flashy decorative animation, fake product imagery, generic BI card clutter or an AI recommendation/action mode.

Current required editable metric structure:

1. **Header:** big primary number, genuine primary visual and one or two supporting numbers.
2. **KPI row:** complete relevant native page metrics (normally four to six cards), with a headline KPI owned once in the hero rather than needlessly repeated.
3. **Bottom:** one or two further relevant charts/tables/breakdowns answering different questions from the header.

Actual bars/lines/dots must build professionally—not merely fade their containing panel. Native labels/values stay intact, animation remains bounded/cancellable, dense fields reveal by group, rapid/reduced paths are instant. Detail cards are compact native-data tooltips, not large-font paragraphs; pointer exit, native source/panel/unit/period, keyboard/Escape and actual target coverage matter.

The latest work includes richer Fleet family/model evidence, Lifecycle purchase/EOL cohorts, Capacity product/data-reduction evidence, factual Deals/CLV exhibits, native Service KPI definitions on the current fictional registers, Save/reuse, health-led Dossier, exact Cell Form motion and repaired compact breakup tooltips. Detailed evolution/rejected directions is in `DECISIONS_AND_REJECTIONS.md` and `WORKLOG.md`.

## 5. Where the wider project stood, and this stream's boundary

The wider Round5 mockup was locked as Phase1 at **R5-109 on2026-12-09**. Its exact reference is included read-only in `references/round5/`. The broader project planned a separate question-led next round; that work is **not the task of this Present-only folder**.

In the original working arrangement, Present was developed in its own parallel workspace while another stream maintained Reliability/other tabs in the real project. Ankur Pansara owns the redesign/mockup decisions; George Lang is the executive sponsor/prototype reviewer; other contributors maintain native finance/install-base and real application work. The new thread's permission is to continue the packaged **Present** stream, not overwrite their work or assume a merge/deployment approval.

This package uses the fictional **70-account** workbook, normally **Kentworth (P-002)** first, as of **18Aug2026**. Some native registers/telemetry/projections and comparisons are modelled/illustrative and must remain labelled. Real-account feeds, credentials and browser auth/runtime files are deliberately absent.

Current Self defaults to **Sales leadership**. Internal single-account Full currently has19slides/Brief8; multi20/9; territory19/9 for the standard fixture/selections. These are test fixtures, not universal product counts.

## 6. What the new thread should do next

- Read this file, `START_HERE.md`, `CLAUDE.md`, current status, decisions and source map.
- Verify the handoff/checksums and reproduce current DEV from canonical source. Optional offline/browser smoke is documented.
- **Continue DEV `422a1124ca00412cbb55d5c8d14be95e` (uniform slides in the Daylight look, `docs/PRESENT_DAYLIGHT.md`; the several-accounts and territory decks on the same format, `docs/PRESENT_PORTFOLIO_DECKS.md`; the rebuilt studio home, `docs/PRESENT_STUDIO_HOME.md`), not older frozen PROD `e86c76dbd18626dc997df6c3f347838e`.** PROD is the approved local reference, not a live deployment. Transfer is not promotion. Tooltip cards on every chart since 2026-12-13 (`docs/PRESENT_TOOLTIP_CARDS.md`); Tooltips still open Off. Account snapshot on the home rebuilt 2026-12-13 (`docs/PRESENT_ACCOUNT_SNAPSHOT.md`). One slide per area rebuilt on the uniform format 2026-12-13 (`docs/PRESENT_AREA_SLIDES.md`). Explore business snapshot on the home rebuilt as tabs and a stage 2026-12-13 (`docs/PRESENT_BUSINESS_SNAPSHOT.md`).
- Report the current context/constraints and wait for the user's NEW specific slide task. Do not independently redesign everything, run old R5-93/B-18 setup, merge/deploy, modify protected Reliability/native tabs, export private browser state or call an LLM API.
- Edit modern `presentation-src/layers/`, build DEV only, preserve native data/periods/gates and show genuine pointer/motion evidence before broader rollout. Keep cost bounded and replies concise.

The root rules and background/current-status docs take precedence over old-machine paths and historical candidate descriptions preserved under `context/` or in frozen releases.
