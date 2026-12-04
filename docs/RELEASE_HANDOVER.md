# TGPU-PORTFOLIO-002 — HQ release handover

## Scope and evidence before cutover

- Baseline Gemini commit `bea090f0468a5c273558658e1d60ecf4e1541fb3`. The public apex served matching index HTML, corporate CSS and JavaScript. Cloudflare `tgpu-main` baseline deployment `9146ccd6-b4a6-4a1d-a899-f9353ec45245`, version `1bac6707-6300-48fc-b5fd-5f3e412b531b`. The existing Workers pipeline remains in charge; the HQ custom domain and mail/DNS records are not changed.
- Cloudflare PR build 09874ea9-d0b1-4697-b721-ec99689d777b ran `wrangler preview` without creating `dist/site`. The repository now runs the existing allowlisted asset builder as Wrangler’s custom build hook, leaving dashboard configuration, branch analytics separation and Worker bindings unchanged.
- Repairs: working search and category filters; plain-text search handling; early theme initialization with storage-error fallback; mobile header, drawer and tablet cards; canonical locale URLs; accurate product status and approved ecosystem links; SHOPS as the first marketplace entry; refreshed public screenshots. No change to the separate SHOPS app or its commerce.
- All portfolio images are actual signed-out public screenshots. See [source manifest](SCREENSHOT_MANIFEST.md). Healthcare links to a fictional workflow without the ambiguous homepage alert; no screenshot from a privileged workspace is used.
- Removed unused internal-copy imports from the current public source tree. Original company records stay in Notion and Drive. The old Git commit remains in history and was not rewritten. The Worker asset allowlist already excludes these source imports; Express now does also.
- Verification gates: frozen Bun install; source syntax checks; seven privacy/analytics tests; multilingual corporate link and asset checks; allowlisted Worker build; Chromium browser checks at six widths each in EN/BM/AR, theme persistence, fallback, search, and navigation. Capture and emulation are not physical-device verification. No payment attempt, customer-count or full product-readiness claim.

## Deploy and verify

1. Reconcile exact main and required CI, then merge the verified correction through the existing GitHub workflow.
2. Obtain exact-head Workers build evidence and live deployment version, not just a 200 homepage.
3. Compare live output including CSS, theme script, screenshots, locale links and posthog-config presence against preflight. Do not expose the config values or change consent defaults.
4. Roll back through the existing `tgpu-main` deployment controls to version `1bac6707-6300-48fc-b5fd-5f3e412b531b` if the release introduces a critical regression. Do not change DNS, Zoho Mail, the custom-domain binding or other applications.
