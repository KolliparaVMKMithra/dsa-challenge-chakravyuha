# Contribute to Chakravyuha

## Prepare a change

1. Read the [repository guide](README.md#repository-guide) and follow the [local setup](README.md#run-locally).
2. Branch from the agreed review base. Keep unrelated design, application and deployment changes separate.
3. Use disposable accounts and databases. Keep credentials, participant workbooks, QR images, browser state and logs out of Git.
4. Reproduce the current behavior before editing. For a security or privacy concern, follow [private reporting](SECURITY.md) first.

## Check your work

- Run the [test guide](docs/testing.md). Record passed, failed and skipped checks.
- For API changes, test allowed and denied roles, validation errors and existing clients. Update [the API guide](docs/api.md).
- For interface changes, check keyboard navigation, focus, reduced motion, both themes and phone and desktop layouts. Use only synthetic data in screenshots.
- For assets, confirm usage rights, inspect metadata and preserve distributed URLs. Use `git mv` for moves and run `python scripts/check_layout.py`.
- For infrastructure or database changes, describe staging validation, restore requirements and rollback. Keep production actions separate from review.

## Submit for review

Inspect the staged diff for unintended files and private information. Describe the reason, affected workflows and evidence in the pull request. Identify skipped checks and request independent review for changes affecting access, data or deployment. Never publish confidential reproduction steps or a diff that exposes an unresolved issue.
