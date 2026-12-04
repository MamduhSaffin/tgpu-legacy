# TGPU Legacy — Permanent Corporate Architecture & Engineering AGENTS Guide

## 1. Parent Organization & Governance
- **Parent Organization**: TGPU Legacy (Tok Guru Pulau Ubi Legacy, SSM 202603149563 / 003857959-A).
- **Core Positioning**: Malaysian corporate headquarters connecting Southeast Asia and the GCC through business advisory, practical digital products, and disciplined technology innovation.
- **Founding Scholarly Legacy**: Named after Tok Guru Pulau Ubi (founder Muhammad Mamduh Saffin’s grandfather in Tumpat, Kelantan).

## 2. Corporate Ecosystem Divisions
1. **TGPU Legacy (`https://tgpu.my`)**: Corporate HQ, unified flagship portfolio, executive leadership, and strategic partnership intake.
2. **TGPU Digital Ecosystem (`https://os.tgpu.my`)**: Practical applications and solutions for individuals, communities, education, and Malaysian SMEs.
3. **TGPU Innovator Labs (`https://tgpu.tech`)**: Advanced technology development, engineering incubation, industry operating systems, and public application directory.
   - *Business OS (`https://tgpu.tech/business-os/`)*: Enterprise workflow foundation.
4. **TGPU Gulf Advisory (`https://tgpugulf.com`)**: Malaysia–GCC commercial advisory, market entry, distributor qualification, and international matchmaking.
   - *GulfOS (`https://os.tgpugulf.com`)*: Regional operations coordination workspace.
5. **GCC Market Entry (`https://gccmarketentry.me`)**: Free educational knowledge hub providing source-first guidance for Malaysian businesses exploring Gulf expansion (zero paywalls).
6. **SHOPS (`https://shop.tgpugulf.com`)**: Central commercial software marketplace and merchant operating system (plural `shops.tgpugulf.com` redirects to canonical singular).

## 3. Cloudflare Infrastructure & Deployment Rules
- **Approved Platform**: Cloudflare (Workers, Pages, and custom domains).
- **Legacy Restriction**: Microsoft Azure is legacy only. No new Azure resources or deployment pipelines.
- **Security & DNS**: Preserve Zoho Mail records (MX, SPF, DKIM, DMARC), custom domains, and existing Worker/Pages bindings.
- **Secret Management**: Never hardcode keys. Use server-side proxy routes and environment variables where applicable.

## 4. Portfolio Selection & Readiness Standards
- **One Flagship Per Distinct Product**: Select the single strongest representative implementation across `.my`, `.tech`, and `.tgpugulf.com` based on actual workflows, UX, security, readiness status, and commercial relevance.
- **Accurate Readiness Classification**:
  - Commercially available
  - Pilot ready
  - Functional demonstration
  - Public preview
  - Development
  - Verification pending
- **Evidence-Based Claims**: No fabricated revenue, customers, partnerships, or unverified capabilities.

## 5. Multilingual & Accessibility Requirements
- **Supported Languages**: English (`index.html`, default), Bahasa Melayu (`ms.html`), Arabic (`ar.html`, full RTL with `Noto Kufi Arabic`).
- **Accessibility**: WCAG AA contrast, reduced-motion compliance (`prefers-reduced-motion`), keyboard navigability, and clear focus states.
- **Analytics**: PostHog consent-based integration (Project ID `763571`) preserving privacy boundaries.
