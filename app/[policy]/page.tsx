import { notFound } from 'next/navigation'
import { Logo, Theme } from '@/components/shared'
import Link from 'next/link'
const policies = {
  privacy: [
    'Privacy notice',
    'When you sign in, VUPAY processes a mobile number for verification. We store an encrypted number, a lookup identifier, a display name, session records, sandbox activity and security logs. SMS delivery may use Twilio. Test-mode checkout may use Razorpay.',
    'The sample identity flow accepts test values only. No identity documents or selfie images are uploaded. QR images are decoded in your browser. Your theme preference is stored locally.',
    'Account data stays in the test database until the operator clears it. Do not enter real financial or identity details.',
  ],
  terms: [
    'Terms of use',
    'VUPAY is a software sandbox. Balances, coins and cards carry no monetary value. No funds are transferred through UPI, BBPS, IMPS or NEFT. Test checkout must use test credentials.',
    'Use only test data, keep your PIN private and avoid sharing verification codes. The calculator illustrates assumptions and offers no guaranteed cashback. Network names are illustrative and do not indicate endorsement.',
  ],
  grievance: [
    'Grievance redressal',
    'For a sandbox issue, include the date and reference ID. Never share a PIN, verification code, card number or identity document.',
  ],
}
export default async function Policy({ params }: { params: Promise<{ policy: string }> }) {
  const { policy } = await params
  if (!Object.hasOwn(policies, policy)) notFound()
  const [title, ...paragraphs] = policies[policy as keyof typeof policies]
  const {
    GRIEVANCE_NAME: name,
    GRIEVANCE_ADDRESS: address,
    GRIEVANCE_EMAIL: email,
    GRIEVANCE_PHONE: phone,
  } = process.env
  return (
    <main id="main" className="wrap">
      <div className="navrow">
        <Logo />
        <Theme />
      </div>
      <article className="panel pad stack max-w-3xl mx-auto mt-16">
        <h1 className="text-3xl font-bold">{title}</h1>
        {paragraphs.map((t) => (
          <p key={t}>{t}</p>
        ))}
        {policy === 'grievance' ? (
          name && email && phone && address ? (
            <address className="stack">
              {name}
              <a href={'mailto:' + email}>{email}</a>
              <a href={'tel:' + phone}>{phone}</a>
              {address}
            </address>
          ) : (
            <p className="notice">
              No grievance officer has been published for this sandbox. Please contact the person who
              invited you to test it.
            </p>
          )
        ) : (
          <Link href="/grievance" className="accent">
            Grievance redressal
          </Link>
        )}
        <Link className="accent" href="/">
          Back to VUPAY
        </Link>
      </article>
    </main>
  )
}
