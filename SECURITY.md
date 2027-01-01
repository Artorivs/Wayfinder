# Security and privacy

This educational build is intended for fictional cases. Do not use confidential, privileged or personally identifying material.

- The HTML runs without an account or automatic case upload. Visiting an external source opens the relevant third-party website. Optional AI requires confirmation of a chosen endpoint and excerpt. Automatic masking is incomplete. Models may retain text or return misleading questions.
- Web Crypto encrypts exported .wfc files using AES-256-GCM, a new random 12-byte IV and a password-derived key using PBKDF2-HMAC-SHA256 with 600,000 iterations and a fresh 16-byte salt. Version bytes are authenticated. There is no password recovery. Store passwords separately. Archives are specific to this release family.
- This protects the exported file only. The running tab, screen, clipboard, browser profiles, file history and printed documents may expose facts. Deleting a session does not erase external copies. Use trusted devices and keep local software updated.
- The optional helper accepts local requests on loopback only. It checks Origin, Host, request marker and length. Temporary files are removed on normal completion. It is not a production server or an isolation boundary for malicious documents. It does not fetch model responses. Stop it after use.
- Keep secrets, personal case files and cloud credentials out of Git. Report issues privately to the maintainer using a minimal synthetic reproducer. Do not post confidential inputs or passwords publicly.

## Publication checklist

Before any external release, review source currency, special procedures and limits, legal advice boundaries, accessibility and supported browsers. Identify the operator, contact channel and actual processors. Verify notice, consent, withdrawal, retention, deletion, incident response, cross-border processing and AI labelling obligations for the intended deployment. Review third-party rights and naming. No live service terms, operator identity, compliance approval or completed external audit are represented by this prototype.
