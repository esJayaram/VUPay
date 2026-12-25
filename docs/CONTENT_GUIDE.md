# VUPAY content publishing guide

VUPAY is a browser-based fintech demonstration. Content must never imply real money movement, production authentication, a deployed API, regulatory authorization, certified security, or guaranteed performance unless those facts are independently verified.

## Content model and templates

- **Source of truth:** `src/content/site.json` contains the brand, domain, canonical URL, repository URL, metadata, demo notice, homepage hero, feature cards, steps, security information, and FAQs.
- **Presentation:** `src/components/LandingPage.tsx` uses reusable card/list templates. Keep feature IDs stable (`transfers`, `qr`, `bills`, `ledger`) because the IDs map to actions and icons. FAQ IDs must be unique lowercase slugs.
- **Metadata:** after editing the title or description, run `npm run content:sync`. This generates the HTML title, description, canonical URL and social metadata, and updates `metadata.json` while preserving other application settings.
- **Assets:** keep images in `src/assets/images/` and import them through Vite instead of using development-only `/src/assets/...` URLs. Give informative images descriptive alternative text.
- **Voice:** use plain language, sentence case, the spelling VUPAY, and action-oriented labels. Clearly distinguish sample balances, test identifiers, mock verification and illustrative API responses from real services.

## Bulk update workflow

1. Identify affected content records and UI strings. Check that their wording matches the actual application behavior.
2. Edit the source content records; keep stable IDs and preserve existing component behavior.
3. Review spelling, grammar, metadata, navigation targets, responsive layout, and keyboard access. Use only sample information in examples.
4. Run `npm run content:sync`, `npm run content:check`, `npm run lint`, and `npm run build`.
5. Review the diff. In a browser, verify the landing page on narrow and wide screens, FAQ expansion, footer links, dashboard/QR/bill actions, and developer sandbox success/error states. Review the demo notice and sample-data prompts before publishing.
6. Commit changes on a feature branch and request review before merging or deploying.

## Migration summary

This content update centralizes the landing page copy and metadata, replaces unverified usage/settlement/security claims and testimonial copy with descriptions of the implemented demo, corrects the source repository URL, repairs navigation and build-resolved image references, and standardizes copy across onboarding, authentication, QR, bill, ledger, profile and admin screens. The update is not a payment-backend or production-security implementation.
