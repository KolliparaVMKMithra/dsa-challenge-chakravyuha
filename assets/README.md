# Maintain club assets

Keep full-resolution originals in `photos/` and `team/`. The frontend serves copies from `frontend/public/` at established URLs. The official WebP logo variants live in [public/brand](../frontend/public/brand). Preserve their proportions, transparency and the Chakra rotation center.

[Event originals](events/sih-2026) correspond to the [published downloads](../frontend/public/events/sih-2026). Verify publication rights, metadata and contact information before replacing both copies. Keep personal registrations, attendance lists and room workbooks outside this directory.

The [certificate example](certificates/sample_certificate.png) illustrates the design. The renderer uses the [backend logo](../backend/assets/brand/club_logo.jpg) and bundled fonts. The [problem catalog](../backend/data/sih-2026/problem-statements.xlsx) supplies initial SIH data.

Run `python scripts/check_layout.py` after moving or refreshing assets.
