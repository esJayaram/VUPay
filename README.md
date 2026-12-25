# VUPAY

**Your Money. Your Way.** A responsive Next.js wallet application for sandbox testing. The branch replaces the Vite prototype. The earlier implementation remains available in Git history.

## Start locally

Use Node.js 22.14+ or 24, npm, and Docker Compose v2. Run these commands in the checkout root.

```sh
npm run setup
npm ci
docker compose up -d --wait
npm run db:deploy
npm run db:seed
npm run dev
```

Visit [localhost:3000](http://localhost:3000). Use that exact origin, including the hostname, for the sign-in cookie and origin check. The setup script creates a private .env with random local keys and refuses to overwrite an existing file. The Compose services bind to loopback. The seed command requires an empty local database and prints newly generated PINs once. Keep them private.

| Local profile | Mobile | Use |
| --- | --- | --- |
| Ananya Rao | 9000000001 | Approved customer with transactions |
| Operations | 9000000002 | Access to /admin |
| Rohan Shah | 9000000003 | Pending sample review |

1. Login with a seeded mobile number. Copy the temporary code displayed by the local server into the OTP field and use the matching generated PIN.
2. To test onboarding, choose **Open Free Account** and enter a different fictional number. Use the sample PAN, OTP and liveness controls, then create a test PIN. Use a separate private browser window for the admin to review the submission.
3. Refresh the wallet after approval. Try a simulated top-up, send to another profile’s VUPAY ID, create a QR, change a card control, pay a fictional bill or set a budget.
4. An external transfer of ₹10,000 or more moves the amount into a reserve wallet. The admin can release it to clearing or return it to the sender. No funds leave the database.

## Application map

| Path | Responsibility |
| --- | --- |
| app/page.tsx, components/landing.tsx | Public product page, savings calculator, FAQ, mobile web QR |
| app/login, app/api/auth | NextAuth credentials, Redis OTP proof, PIN and JWT session |
| app/dashboard | Overview and subroutes for transfer, bills, cards, analytics and rewards |
| app/admin, app/api/admin | Server-checked operations view, KYC decisions, account suspension, flag resolution and health probes |
| app/invite, app/[policy] | Referral links, privacy, terms and grievance pages |
| app/api/wallet | Authenticated wallet snapshot and validated mutations |
| app/api/razorpay | Test order creation and signed capture webhook |
| components/ui | Local shadcn-style Button, Dialog and Switch primitives using Radix and CVA |
| components/card.tsx, scene.tsx, ribbons.tsx | Perspective card, lazy Three.js scene with fallback, and canvas background |
| lib/model.ts | Shared DTOs, Zod validators, QR parsing and INR helpers |
| lib/server | Data access, cryptography, provider contracts, ledger, rate limits and access checks |
| prisma | PostgreSQL schema, migration SQL, paired posting triggers |
| scripts, tests | Configuration, fixtures, unit and integration checks |

See [the complete tree](TREE.md) for every source path.

## Service configuration

Start with [.env.example](.env.example). Generate independent secrets. FIELD_KEY_BASE64 must decode to exactly 32 bytes. Back up encryption keys separately from the database. Changing keys without re-encryption and reindexing will make existing records inaccessible.

- **Authentication.** LOCAL_OTP only returns a code during loopback development. Keep the development server private. For a hosted sandbox, set LOCAL_OTP=false, set NEXTAUTH_URL to its exact HTTPS origin and provide the three Twilio settings. Use an approved sender and restricted test recipients. Codes expire after 180 seconds. Once a PIN is set, login requires the SMS code and PIN. Session identifiers expire in Redis after 30 minutes. Account suspension increments the database session version.
- **Razorpay.** Set the three Razorpay variables using a test key ID starting with rzp_test_. Subscribe to payment.captured on the HTTPS path /api/razorpay/webhook with a separate signing secret. A callback only displays a pending message. Credit depends on a signed, captured INR payment matching a stored order. Repeated deliveries for the same payment are harmless. The test gateway control stays hidden without these settings.
- **UPI and cards.** The app creates UPI intent strings and QR images and decodes uploaded images locally. Use only fictional addresses in this environment. No UPI app is launched. Virtual and physical cards contain illustrative details. Controls and salted PIN hashes persist locally in the application database. No issuer or card-network transactions occur.
- **Identity and BBPS.** The provider interfaces in lib/server/providers.ts run deterministic test flows. The KYC UI demonstrates OCR, DigiLocker, Aadhaar OTP and selfie checks without uploading identity documents. The adapters do not contact UIDAI, DigiLocker or a biller. The biller list is illustrative. Referrals grant test coins on first approval. Cashback is a calculator example.
- **Public notices.** Supply reviewed GRIEVANCE_NAME, GRIEVANCE_EMAIL, GRIEVANCE_PHONE and GRIEVANCE_ADDRESS together. Until then the site states that no officer is listed. The web QR opens vupay.in. There are no native app binaries.

## Verification

```sh
npm test
npm run typecheck
npm run build
npm audit
```

With migrations applied on a disposable loopback PostgreSQL database, run the following integration checks. They create test records. Seed first if you also intend to run the HTTP test.

```sh
TEST_DATABASE=disposable npm run test:db
# Against npm run dev, with the seed PINs supplied through your shell's environment
node --test tests/api.integration.mjs
```

The HTTP test reads TEST_USER_PIN and TEST_ADMIN_PIN, registers a sample account and exercises the customer/admin boundary. Frequent reruns can trigger the OTP and PIN rate limits. The ledger test checks concurrency, event retries, balance bounds and one-time hold reversal. npm overrides pin two patched transitive Prisma CLI dependencies. Recheck the lockfile and CLI before upgrading.

## Deployment boundary

Run the Next.js Node server with npm run build and npm start using separate hosted sandbox secrets and a fresh database. Apply migrations once per environment. Run behind HTTPS and private database and Redis endpoints. Use the migration SQL, including the triggers. Prisma db push alone omits these protections. Provision the first operator through a reviewed database administration process on a verified, PIN-protected account. The public API cannot grant admin roles.

This release is for test balances only. Live money, actual card issuance and real identity verification are deliberately disabled. Before any public financial launch, complete provider onboarding, independent security and compliance reviews, legal and grievance sign-off, fraud operations, settlement and reconciliation, dispute handling, monitoring, backup restoration, recovery procedures, production identity controls and accessibility testing. No RBI authorization, PCI DSS certification or staffed 24/7 monitoring is claimed.

