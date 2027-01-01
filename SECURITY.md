# Security and privacy

This educational build is intended for fictional cases. Do not use confidential, privileged or personally identifying material.

- The HTML runs without an account or automatic case upload. Visiting an external source opens the relevant third-party website. Optional AI requires confirmation of a chosen endpoint and excerpt. Automatic masking is incomplete. Models may retain text or return misleading questions.
- Web Crypto encrypts exported .wfc files using AES-256-GCM, a new random 12-byte IV and a password-derived key using PBKDF2-HMAC-SHA256 with 600,000 iterations and a fresh 16-byte salt. Version bytes are authenticated. There is no password recovery. Store passwords separately. Archives are specific to this release family.
- This protects the exported file only. The running tab, screen, clipboard, browser profiles, file history and printed documents may expose facts. Deleting a session does not erase external copies. Use trusted devices and keep local software updated.
- The optional helper accepts local requests on loopback only. It checks Origin, Host, request marker and length. Temporary files are removed on normal completion. It is not a production server or an isolation boundary for malicious documents. It does not fetch model responses. Stop it after use.
- The repository is public. Anything committed, including history, can be read and copied by anyone. Keep secrets, personal case files and cloud credentials out of Git. Report issues privately to the maintainer using a minimal synthetic reproducer. Do not post confidential inputs or passwords publicly.

## Publication checklist

The source code is public. GitHub Pages serves a static copy of the app at https://artorivs.github.io/Wayfinder/. It has no accounts, server-side processing or analytics of its own. GitHub, as the host, may log requests. Before offering it as a service beyond teaching, review source currency, special procedures and limits, legal advice boundaries, accessibility and supported browsers. Identify the operator, contact channel and actual processors. Verify notice, consent, withdrawal, retention, deletion, incident response, cross-border processing and AI labelling obligations for the intended deployment. Review third-party rights and naming. No live service terms, operator identity, compliance approval or completed external audit are represented by this prototype.

## Release review

Endpoint changes clear the temporary credential and both suggestion caches. Responses are limited to 64,000 bytes before parsing, with a separate length and schema check on the content. The exact cache stays in the assistant view and the related-topic history stores topic identifiers only. Some identifying details will survive masking. Never send real case material.

The service worker caches four static assets on a dedicated origin. It ignores query-bearing URLs, POST requests and other origins. The public application code is readable. Password encryption applies to exported archives only. Reports, presentation screenshots, in-memory comparisons and the original files are outside that protection. Clear the case and close the tab after the exercise. Removing an installed app may leave site data in the browser.

This is an internal source review and a set of functional tests. Production use needs independent privacy and security review, including deployment configuration, parser isolation, access controls and actual provider behaviour.
