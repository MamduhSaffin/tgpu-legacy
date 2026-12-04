# TGPU Legacy

## Current corporate portfolio

`https://tgpu.my/` is the unified TGPU Legacy HQ. The current site leads with practical digital products and Malaysia–GCC partnership pathways, with English, Bahasa Melayu and Arabic. The sections below describing family education and wellness are retained as historical project notes, not the active HQ positioning.

Workers production is `tgpu-main`. Build through `npm run build:worker`; its allowlisted output is `dist/site`, not the repository root or the `public/` input folder. Preserve the existing Cloudflare custom domain, mail DNS and consent-based analytics. See [release handover](docs/RELEASE_HANDOVER.md).

**TGPU Legacy** stands for **Tok Guru Pulau Ubi Legacy**.

TGPU Legacy is a family legacy platform inspired by the values associated with Tok Guru Pulau Ubi. The project is being developed through two complementary branches:

1. **TGPU Legacy Education** — Quran, Tajwid, Arabic and Islamic education.
2. **TGPU Naturals** — a developing family wellness initiative focused first on responsible education about traditional and natural ingredients.

## Websites

- TGPU Legacy corporate and family-heritage homepage: **https://tgpu.my/**
- TGPU Digital Ecosystem application directory: **https://tgpu.tech/**
- TGPU Gulf Advisory: **https://tgpugulf.com/**
- TGPU Wellness companion: **https://wellness.tgpu.my/**
- The historic TGPU Naturals pages remain in `wellness/` in this repository. The corporate homepage describes the developing Naturals initiative.

The Legacy homepage supports Bahasa Melayu, English and Arabic.

## TGPU Legacy Education

Current learning focus includes:

- Asas Iqra' & Bacaan Al-Quran
- Al-Quran Reading & Tajwid
- Quran Memorisation / Hafazan
- Arabic Language
- Fardu Ain & Islamic Education
- Kids Programme
- 1-to-1 and small-group online classes
- Bahasa Melayu as the main teaching language
- Direct WhatsApp registration with Ustaz Mamduh

## TGPU Naturals

TGPU Naturals is currently in an early development and educational stage.

The initial family product concepts are:

- Kunyit Hitam
- Tongkat Ali
- Sacha Inchi

The wellness website currently focuses on:

- family and brand story
- general ingredient education
- concept product presentation
- regulatory and business-development roadmap
- BM / English / Arabic content
- WhatsApp enquiries and project updates

**Important:** concept visuals are not final product packaging. The website does not make medical treatment claims and does not currently present the developing products as registered products or enable direct online checkout. Actual formulation, labels, manufacturer/supplier information, classification and regulatory details will be updated after verification.

## Legacy

TGPU is an abbreviation of **Tok Guru Pulau Ubi**, the title associated with Ustaz Mamduh's late grandfather. The project continues a family legacy of knowledge, education, service and responsible enterprise.

The family also carries the name through **Surau Tok Guru Pulau Ubi** in their hometown.

## Contact

WhatsApp: **+60 12-641 3812**

## Repository Structure

- `index.html`, `en.html`, `ar.html` — Malay, English and Arabic corporate homepages
- `classes.html`, `classes-en.html`, `classes-ar.html` — classes, teacher information and registration
- `learn*.html` — education learning hub
- `wellness/index.html` — TGPU Naturals website
- `wellness/styles.css` — responsive TGPU Naturals styling
- `wellness/app.js` — trilingual TGPU Naturals interactions
- `sitemap.xml` — search-engine sitemap

## Corporate homepage and deployment

The founder’s November 2026 domain structure places TGPU Legacy at `tgpu.my` and the Digital Ecosystem at `tgpu.tech`. Before this change, the Cloudflare Worker `tgpu-ecosystem-web` served the digital master portal at `tgpu.my`. The GitHub Pages project is configured to publish this repository’s `main` branch root with `tgpu.my` as its custom domain. Verify the Worker version and the public apex before attributing production to this repository.

The three homepage files are static and share `assets/legacy-corporate.css`. The crest and matching favicon are the original Legacy assets in commit `52aaa1c`. The photographs are the same WebP data previously served from the repository’s `assets/legacy/image-data/` chunks. The current classes, Academy, learning and support content retain their routes. Old homepage class links such as `/#register` and `/ar.html#pricing` forward to the same-language class page.

No build step is needed. Run `python3 .github/scripts/verify-legacy-home.py` and `node --check assets/legacy-corporate.js` from the repository root. For a local preview, start `python3 -m http.server 8080` and open `http://localhost:8080/`.


## Naturals reference redesign — September 2026

The `/wellness/` page follows the supplied family-wellness visual reference: a panoramic family hero, cream product cards, a watercolor heritage section, maroon WhatsApp banner and compact footer. The education pages retain their content and layout; a Naturals navigation link connects each language to the matching wellness language.

- Language entry points: `wellness/?lang=ms`, `wellness/?lang=en`, `wellness/?lang=ar`. Arabic uses RTL. The selection updates the address, education links, enquiry text, image descriptions and page metadata, with a fallback when browser storage is unavailable.
- Product arrows and the Learn navigation reveal the ingredient guide. The existing development roadmap, status information and FAQs remain in that expandable area.
- Artwork is illustrative. All three product images and their visible captions identify concept packaging. Sacha Inchi is spelled correctly. No checkout, prices, dosage, certifications or product efficacy claims are presented.
- Optimized artwork and locally served Caveat / Noto Naskh Arabic fonts are in `wellness/assets/`; the accompanying OFL files contain their licences. Botanical references link to Kew Science.
- No build step or dependency installation is required. Publish the repository root as before.

Before replacing the concepts with real products, verify the actual species, formulation, labels, supplier details and applicable product status. Replace the images, alt text and concept notices together in all three languages.

## Legacy landing-page redesign — September 2026

The Malay, English and Arabic homepages follow the approved cream, green and gold landing-page design, with a teaching hero, arched heritage artwork, three learning pillars, four programs, impact band, community cards and footer.

- Community cards use geometric avatars and existing teaching values. Unverified mockup student counts, years and named testimonials are not published.
- `classes.html`, `classes-en.html` and `classes-ar.html` preserve the full existing class offering, teacher information, fees, FAQs and WhatsApp registration. Previous homepage bookmarks for registration, fees, FAQ, international and SSM content route to the matching class page.
- Artwork in `assets/legacy/` is illustrative, inspired by the approved design; it is not a photograph of the actual teacher, students or Surau Tok Guru Pulau Ubi. Community avatars are SVG geometry and contain no portraits.
- The learning hub and TGPU Naturals keep their existing routes. Publishing remains GitHub Pages from the repository root; no build step is needed.

### Headquarters analytics

The corporate homepages on `https://tgpu.my` can send a single PostHog
pageview after the visitor opts in. The three privacy pages provide the same
preference controls and send no events. The browser sends a fixed event and
property allowlist directly to PostHog project 763571 in the US. It uses no SDK,
replay, autocapture, error tracking or person profiles. Events include the
application, public route, language, web or standalone mode, and coarse
attribution. Previously granted consent still covers pageviews. The visitor
must choose Allow again after reading the updated notice to enable interaction
analytics. Declining clears both permissions and the stored analytics IDs. Country reporting
uses Cloudflare Web Analytics. A random browser identifier is stored after
opt-in, and each tab session expires after 30 minutes of inactivity.
Withdrawal, Global Privacy Control, and Do Not Track suppress forwarding.
For internal browser profiles, set `tgpu-analytics-consent-v1` to `internal`
in local storage for the production origin before using the homepage.

Express serves `/posthog-config.js` from runtime variables. For static
Cloudflare Pages and GitHub Pages, run
`npm run build` with the authorized production `POSTHOG_PROJECT_TOKEN` and
`POSTHOG_HOST` in the build environment, then publish the generated
`posthog-config.js` alongside the existing site artifact. The authorized US
capture host is `https://us.i.posthog.com`. Missing or invalid settings
generate an empty config and disable capture. GitHub Pages obtains the values
from repository Actions variables. Keep management keys out of this build.
For the existing `tgpu-main` Worker pipeline, `npm run build:worker` stages
the public artifact in `dist/site` using the repository's asset-only Worker
configuration and current clean URL behavior. Set that command in Workers
Builds before its deploy or preview command. Non-main Workers Builds receive
an empty browser config. Worker and Pages previews are also excluded by the
browser hostname allowlist. The Workers Builds logs for the original repair
preview reported a frozen lockfile mismatch because the earlier wizard
commit added a dependency without updating `bun.lock`. The repair removes
that unused SDK.

Run `npm run lint`, `npm test`, and `npm run build` before release. Use a
mocked capture endpoint for browser validation. On production, check the
config status and MIME type without logging its contents. Confirm the matching
Worker version and that requests are absent before consent. Check the capture
response and query the destination project to confirm delivery. Use a
separately named verification event for test visits and exclude it from
business insights. Keep the version active before the rollout as the rollback
target in Cloudflare Workers Deployments.
If CSP is managed at the edge, verify the authorized ingestion origin against
the existing policy before enabling the build configuration.

The HQ Worker is `tgpu-main`. On 2 December 2026 the custom domain served the
same homepage bytes as revision `6d32b9a` and returned 404 for the
config URL, even though the PostHog setup had merged after that revision
and GitHub Pages builds had succeeded. GitHub Pages success is insufficient
evidence of promotion to the custom-domain Worker. The existing Worker
version was `cbd94b87-0bed-4f27-bcd9-3a83d35e60c9` at inspection.
Preserve the version active immediately before a rollout so it can be
restored using the existing Worker rollback procedure. For GitHub Pages,
revert the merged change and let its deployment workflow republish.

#### Commercial measurement contract

Use the production hostname, product, environment and an allowlisted event
name on every commercial event. Never forward contact details, free-text
fields, clinical data, credentials, payment details or raw transaction IDs.
Use coarse campaign categories only. A production conversion requires
authoritative evidence from that product's live workflow.

| Event | Evidence |
| --- | --- |
| `business_enquiry_initiated` | An eligible visitor opens the business contact channel. |
| `business_enquiry_received`, `partnership_enquiry_received` | The intake service durably accepts the business request and records its category. |
| `demo_requested` | The business demo request is durably submitted. |
| `demo_request_confirmed` | The scheduling or intake service records confirmation. |
| `merchant_onboarding_completed`, `provider_onboarding_completed` | The service confirms the corresponding business onboarding transition. |
| `subscription_started` | The billing service verifies the subscription became active. |
| `payment_checkout_started` | A live checkout is created by the checkout service. |
| `payment_completed` | The existing transaction handler verifies and persists a live payment. Emit once per transaction using that workflow's idempotency mechanism. |

For NIAGA, a merchant's verification of a direct bank transfer is a
merchant-reported state. It does not establish payment processed or received
by TGPU, or subscription revenue. For Healthcare, a `mailto:` link only
supports enquiry initiation, and then only from an approved business-only
page. Keep appointments and other patient workflows outside analytics.
A demo host uses a separate environment and never contributes to production
conversions.

HQ records `portfolio_filter_selected`, `product_details_opened`,
`product_live_site_clicked`, and `enquiry_started`. The last event records
when the visitor chooses to open an email draft. Only an authoritative intake
system can confirm enquiry receipt. The browser sends no form contents.

For UTM links use lowercase values. The source and medium pairs are
`linkedin/social`, `facebook/social`, `instagram/social`, `tiktok/social`,
`whatsapp/messaging`, `email/email`, `youtube/video`, and `partner/referral`. Approved campaign slugs are
`legacy-hq`, `niaga`, `teman-haramain`, `healthcare-b2b`,
`amanah-os`, and `matchos`. Avoid names, personal identifiers,
referral IDs and lead details in all campaign parameters.

Use two consecutive 24-hour windows in Asia/Kuala_Lumpur in the
[TGPU Growth Intelligence dashboard](https://us.posthog.com/project/763571/dashboard/2441977).
Read Cloudflare edge HTTP requests and browser visits/pageviews from their
respective datasets. Use the project pageview trend for capture health.
Mark conversion and attribution coverage unavailable until verified.
