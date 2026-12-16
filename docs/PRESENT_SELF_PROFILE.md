# Self profile default and Account health seeding (DEV)

Updated2026-12-10. DEV89e6284cdc2361055de9ae649decb2f9; PROD e86c76db remains the frozen approved checkpoint.

## Cause and correction

Sales leadership's native default is Executive brief. `prsSeedPick` includes optional Account health only when the recipe's depth is Full; changing the depth later does not restore it. Health data55/100 is present and the metric is allowed internally.

The canonical pwlc-script now wraps actual new seeding: for Sales leadership, a NEW single-account internal presentation includes health at either depth. It never re-adds health after an explicit manual deselection or over an existing saved record. What moved stays excluded. Customer-room health remains excluded; aggregate decks retain their native portfolio opening rather than a made-up composite health slide.

## Signed-in Self default

Self keeps the native id/name/job context; its presentation profile defaults to Sales leadership (`sales.ld`). The native role detector is a const and is not replaced. A wrapper after native Open applies Self's selected/default profile, and native role changes are remembered in `sentinel.present.selfRole.v1` (try/catch; blocked storage works per page). Selecting another teammate does not give them Self's profile. Later explicit role choices are respected.

This is a frontend prototype default, not actual company authentication/RBAC. Sales leadership keeps its native access; the explicit Pricing/Reliability demo restrictions still apply only when the District-manager profile is selected.

## Verified fixture counts

Current Self/Sales leadership: account19full/8brief, portfolio20/9, territory19/9. Account health is present in both account depths; no What moved anywhere. Data, scope and selected metrics can change counts.

`preview_self_profile.py` checked defaults, six native paths, health presence, manual deselection, saved exclusions, customer room, persisted role choice and storage-blocked fallback. `verify_present_workflow.py` chooses the leadership counts only when its marker/currentrole match; older PROD keeps its own baseline.

## If an older saved review still lacks health

That explicit configuration is preserved. Open Edit setup → Which metrics → Opening and enable Account health, then save changes. Check Internal audience; health is not customer-facing. No whole-role/account sweep or new visual redesign was run.

No production promotion, real-project merge, source-round5/protected-tab edit, new data calculation or backend service.
