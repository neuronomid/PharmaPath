# Reference DB (public/ref.json): sources & method
Built by /workspace/dpd/build_ref.py (2026-10-25).
- **Universe/selection:** Health Canada Drug Product Database (DPD) "marketed" extract, human products with 1–5 active ingredients, grouped by normalized ingredient set (salt words stripped). Every group with a WHO ATC code is included (1,789), excluding diagnostics (ATC V04/V07/V08, 38) and products with no ATC (2). Sorted by number of marketed DINs (a proxy for how common it is). There are fewer than 2,500 distinct marketed ingredient groups in Canada, so this covers all of them; natural health products (NPNs) are excluded.
- **Brands:** DPD brand names (strength/form words stripped); generic-named products are counted, not listed.
- **Strengths/forms/routes:** DPD ingred/form/route files.
- **Rx/OTC + NAPRA:** DPD schedule; Rx → NAPRA Schedule I; OTC matched to NAPRA National Drug Schedules (napra.ca xls). Multiple matches → "depends on strength" (flagged); no match → Unscheduled (flagged).
- **Class:** WHO ATC (2021 index) + hand-written plain-language class, mechanism, class side effects and warning per ATC level 3 (atc3plain.json).
- **Uses / dose / side effects:** openFDA drug-label bulk (DailyMed SPL, export 2026-10-23), exact generic-name match, oral labels preferred. US label → flagged where class-level fallback used. The 194 learning drugs use the app's curated text.
- Flags (`fl`): uses class-level, side effects class-level, dose missing, schedule uncertain.
