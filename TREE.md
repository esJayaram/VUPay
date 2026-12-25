# VUPAY source tree

Generated files, build assets and local secrets are excluded.

```text
VUPay/
├── .env.example
├── .gitignore
├── .prettierrc.json
├── README.md
├── TREE.md
├── app/
│   ├── [policy]/
│   │   └── page.tsx
│   ├── admin/
│   │   └── page.tsx
│   ├── api/
│   │   ├── admin/
│   │   │   └── route.ts
│   │   ├── auth/
│   │   │   ├── [...nextauth]/
│   │   │   │   └── route.ts
│   │   │   └── otp/
│   │   │       └── route.ts
│   │   ├── razorpay/
│   │   │   ├── order/
│   │   │   │   └── route.ts
│   │   │   └── webhook/
│   │   │       └── route.ts
│   │   └── wallet/
│   │       └── route.ts
│   ├── dashboard/
│   │   ├── analytics/
│   │   │   └── page.tsx
│   │   ├── bills/
│   │   │   └── page.tsx
│   │   ├── cards/
│   │   │   └── page.tsx
│   │   ├── page.tsx
│   │   ├── rewards/
│   │   │   └── page.tsx
│   │   └── transfer/
│   │       └── page.tsx
│   ├── error.tsx
│   ├── globals.css
│   ├── icon.svg
│   ├── invite/
│   │   └── page.tsx
│   ├── layout.tsx
│   ├── loading.tsx
│   ├── login/
│   │   └── page.tsx
│   ├── manifest.ts
│   └── page.tsx
├── components/
│   ├── admin.tsx
│   ├── analytics.tsx
│   ├── bills.tsx
│   ├── card.tsx
│   ├── cards.tsx
│   ├── landing.tsx
│   ├── login.tsx
│   ├── overview.tsx
│   ├── rewards.tsx
│   ├── ribbons.tsx
│   ├── scene.tsx
│   ├── shared.tsx
│   ├── transfer.tsx
│   ├── ui/
│   │   ├── button.tsx
│   │   ├── dialog.tsx
│   │   └── switch.tsx
│   ├── wallet-page.tsx
│   └── wallet-shell.tsx
├── components.json
├── compose.yaml
├── lib/
│   ├── model.ts
│   ├── server/
│   │   ├── accounts.ts
│   │   ├── auth.ts
│   │   ├── crypto.ts
│   │   ├── db.ts
│   │   ├── guard.ts
│   │   ├── http.ts
│   │   ├── ledger.ts
│   │   ├── providers.ts
│   │   └── wallet.ts
│   └── utils.ts
├── next.config.mjs
├── package-lock.json
├── package.json
├── postcss.config.mjs
├── prisma/
│   ├── migrations/
│   │   ├── 20261225000000_wallet/
│   │   │   └── migration.sql
│   │   └── migration_lock.toml
│   └── schema.prisma
├── scripts/
│   ├── seed.ts
│   └── setup.mjs
├── tests/
│   ├── api.integration.mjs
│   ├── controls.test.ts
│   └── ledger.integration.ts
└── tsconfig.json
```
