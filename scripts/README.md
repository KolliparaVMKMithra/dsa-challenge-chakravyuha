# Maintainer tools

Run these commands from the repository root with the backend environment active.

| Command | Behavior |
| --- | --- |
| `python scripts/check_layout.py` | Check local documentation links and compare asset copies without a database. |
| `python -m scripts.check_students` | Read one address per line from standard input and print aggregate match counts. Requires an explicit `DATABASE_URL`. Use an authorized read-only role and protected input. |
| `python -m backend.verify_api` | Run the existing disposable API checks. |
| `python -m backend.bootstrap_admin` | Provision the first administrator on a new installation only. Verify the target and keep traffic disabled during setup. |
| `python -m backend.seed_ps` | Populate missing SIH statements from the packaged problem workbook. |
| `python -m backend.seed_room_allocation` | Write team room assignments from an approved workbook. Set `SIH_ROOMS_WORKBOOK` to the intended file. |

Backend commands remain Python modules so existing jobs and imports keep working. Startup can initialize a new database. Run writes only after checking the target, authorization and backup. The room importer accepts an explicitly mounted read-only workbook in containers. Locally it also recognizes `private/imports/SIH_Room_Allocation_Final.xlsx` and the original root filenames. Never commit operational inputs.
