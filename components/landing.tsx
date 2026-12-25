'use client'
import Link from 'next/link'
import { useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  ChartNoAxesCombined,
  CreditCard,
  Gift,
  Menu,
  Plus,
  ReceiptText,
  ScanLine,
  ShieldCheck,
  Users,
  X,
  Zap,
  Smartphone,
  Wallet,
} from 'lucide-react'
import { Logo, Theme, QR } from './shared'
import { Button } from './ui/button'
import { Dialog } from './ui/dialog'
import { VCard } from './card'
import Ribbons from './ribbons'
import Scene from './scene'
import { rupees } from '@/lib/model'
const links = [
  ['Personal', '#personal'],
  ['Business', '#business'],
  ['Cards', '#cards'],
  ['Security', '#security'],
  ['Pricing', '#pricing'],
]
const features = [
  {
    icon: ScanLine,
    name: 'UPI & QR payments',
    copy: 'Scan a code or pay by UPI ID.',
    path: 'transfer',
    tone: 'mint',
  },
  {
    icon: CreditCard,
    name: 'Smart cards',
    copy: 'Manage virtual and physical cards.',
    path: 'cards',
    tone: 'blue',
  },
  {
    icon: ReceiptText,
    name: 'Bills & recharges',
    copy: 'Electricity, mobile, FASTag and more.',
    path: 'bills',
    tone: 'violet',
  },
  {
    icon: ChartNoAxesCombined,
    name: 'Spend insights',
    copy: 'Track categories and set a budget.',
    path: 'analytics',
    tone: 'orange',
  },
  {
    icon: Users,
    name: 'Split a bill',
    copy: 'Share an expense with friends.',
    path: 'transfer?mode=split',
    tone: 'blue',
  },
  {
    icon: Gift,
    name: 'Cashback & coins',
    copy: 'Reveal rewards and invite friends.',
    path: 'rewards',
    tone: 'mint',
  },
]
const questions = [
  [
    'Can I move real money?',
    'VUPAY currently runs in a sandbox. Balances, card details, bank accounts, cashback and transfers are examples. Razorpay checkout uses test mode only.',
  ],
  [
    'What do I need to open an account?',
    'Verify a mobile number, complete the sample identity steps and choose a transaction PIN. In the local sandbox, use fictional details only. An admin reviews the application.',
  ],
  [
    'How do card controls work?',
    'Open Cards to freeze a sample card, adjust its spending limit and manage online, contactless and international use. The controls apply to your test profile.',
  ],
  [
    'Can I use VUPAY on my phone?',
    'Open the website in a mobile browser or scan the QR code on this page. There is no native app download yet.',
  ],
  [
    'How is my information handled?',
    'Mobile numbers are encrypted in the database. The identity preview uses fixed test inputs and stores a simulated verification reference. See the privacy notice for details.',
  ],
]
export function Landing() {
  const [menu, setMenu] = useState(false),
    [modal, setModal] = useState(''),
    [monthly, setMonthly] = useState(15000)
  const cashback = Math.min(monthly * 0.01, 300),
    fees = monthly * 0.005
  return (
    <>
      <header className="topbar">
        <div className="wrap navrow">
          <Logo />
          <nav aria-label="Main navigation" className={'navlinks ' + (menu ? 'expanded' : '')}>
            {links.map(([label, href]) => (
              <a key={href} href={href} onClick={() => setMenu(false)}>
                {label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2 sm:gap-4">
            <Theme />
            <Link className="loginlink" href="/login">
              Login
            </Link>
            <Button className="navcta" asChild>
              <Link href="/login?mode=signup">
                Open Free Account <ArrowUpRight size={17} />
              </Link>
            </Button>
            <Button
              size="icon"
              variant="ghost"
              className="hamburger"
              aria-label="Toggle menu"
              aria-expanded={menu}
              onClick={() => setMenu(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </Button>
          </div>
        </div>
      </header>
      <main id="main" className="landing">
        <section className="hero" id="personal">
          <div className="wrap herogrid">
            <div className="hero-copy">
              <p className="kicker">
                <i /> DIGITAL WALLET SANDBOX
              </p>
              <h1>
                Your Money.
                <br />
                <em>Your Way.</em>
              </h1>
              <p className="intro">
                Experience zero-fee UPI, instant wallet transfers and smart cards in one place.
              </p>
              <div className="ctas">
                <Button asChild>
                  <Link href="/login?mode=signup">
                    Open Free Account <ArrowRight size={19} />
                  </Link>
                </Button>
                <Button variant="outline" onClick={() => setModal('phone')}>
                  <Smartphone size={19} /> Get the app
                </Button>
              </div>
              <p className="fine">
                <ShieldCheck size={16} /> Test balances only. No real money moves.
              </p>
            </div>
            <div className="hero-art">
              <Ribbons />
              <div className="halo" />
              <VCard />
            </div>
          </div>
        </section>
        <section className="wrap blockspace feature-block" id="cards">
          <div className="section-head">
            <h2>
              One wallet. <span>Everyday essentials.</span>
            </h2>
            <button
              className="accent flex items-center gap-1 text-sm font-bold"
              onClick={() => setModal('features')}
            >
              View all features <ArrowUpRight size={17} />
            </button>
          </div>
          <div className="featuregrid" id="all-features">
            {features.slice(0, 4).map(({ icon: Icon, name, copy, path, tone }) => (
              <Link key={name} className={'panel feature ' + tone} href={'/dashboard/' + path}>
                <div className="line">
                  <div className="feature-icon">
                    <Icon size={26} strokeWidth={1.8} />
                  </div>
                  <ArrowUpRight className="feature-arrow" size={19} />
                </div>
                <h3>{name}</h3>
                <p>{copy}</p>
              </Link>
            ))}
          </div>
        </section>
        <section className="wrap blockspace duo" id="pricing">
          <div className="panel pad calculator">
            <div className="kicker">
              <Zap size={16} /> PRICING
            </div>
            <h2>Estimate your savings</h2>
            <div className="line">
              <label htmlFor="spend">Monthly payments</label>
              <b>{rupees(monthly * 100)}</b>
            </div>
            <input
              id="spend"
              type="range"
              min="0"
              max="60000"
              step="500"
              value={monthly}
              onChange={(e) => setMonthly(Number(e.target.value))}
            />
            <div className="grid grid-cols-2 gap-4">
              <div>
                <small>Cashback</small>
                <h3>{rupees(cashback * 100)}</h3>
              </div>
              <div>
                <small>Fees avoided</small>
                <h3>{rupees(fees * 100)}</h3>
              </div>
            </div>
            <p className="muted text-xs">
              Illustration with 1% cashback up to ₹300 and a comparison fee of 0.5%. Sandbox transfers
              carry no fee.
            </p>
          </div>
          <div className="panel pad business" id="business">
            <div className="kicker">
              <Wallet size={16} /> BUSINESS
            </div>
            <h2>Collect with a QR code</h2>
            <p>Try a sample checkout, split a bill and see each payment in your wallet history.</p>
            <div className="flex flex-wrap gap-4 mt-6">
              <Button asChild variant="outline">
                <Link href="/dashboard/transfer?mode=receive">
                  Create QR <ArrowRight size={16} />
                </Link>
              </Button>
              <Button asChild variant="ghost">
                <Link href="/dashboard/transfer?mode=split">Split a bill</Link>
              </Button>
            </div>
            <div className="receipt-art" aria-hidden>
              <ScanLine size={95} />
            </div>
          </div>
        </section>
        <section id="security" className="wrap blockspace">
          <div className="panel pad duo secure">
            <Scene />
            <div>
              <div className="kicker">
                <ShieldCheck size={16} /> SECURITY
              </div>
              <h2>Built with safeguards</h2>
              <p>
                Mobile number encryption with AES-256-GCM, transaction PINs and automated flags for large
                external transfers.
              </p>
              <p className="mt-3 text-sm muted">
                RBI readiness review, PCI DSS assessment and staffed 24/7 fraud monitoring remain launch
                requirements.
              </p>
            </div>
          </div>
        </section>
        <section className="wrap blockspace faq">
          <h2>Frequently asked questions</h2>
          {questions.map(([q, a]) => (
            <details key={q}>
              <summary>
                {q}
                <Plus size={19} />
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </section>
      </main>
      <footer>
        <div className="wrap">
          <div className="line flex-wrap gap-8">
            <Logo />
            <div className="flex flex-wrap gap-x-6 gap-y-3">
              <Link href="/privacy">Privacy policy</Link>
              <Link href="/terms">Terms of use</Link>
              <Link href="/grievance">Grievance redressal</Link>
              <Link href="/invite">Invite friends</Link>
            </div>
          </div>
          <p className="mt-6 muted text-xs">
            © {new Date().getFullYear()} VUPAY · Sandbox only. Card networks and payment services are
            illustrated for testing.
          </p>
        </div>
      </footer>
      <Dialog
        title={modal === 'phone' ? 'VUPAY on your phone' : 'All wallet features'}
        description={
          modal === 'phone'
            ? 'Scan to open the web app on your phone.'
            : 'Choose a feature to try after signing in.'
        }
        open={!!modal}
        onClose={() => setModal('')}
      >
        {modal === 'phone' ? (
          <div className="flex flex-col items-center gap-5">
            <QR text="https://vupay.in/" label="Open vupay.in on mobile" />
            <a className="accent font-bold" href="https://vupay.in/">
              vupay.in
            </a>
            <p className="muted text-sm">
              To install the web app, choose Add to Home Screen in your mobile browser.
            </p>
          </div>
        ) : (
          features.map(({ icon: Icon, name, path }) => (
            <Link key={path} className="line listrow" href={'/dashboard/' + path}>
              <span className="flex items-center gap-3">
                <Icon size={20} />
                {name}
              </span>
              <ArrowRight size={16} />
            </Link>
          ))
        )}
      </Dialog>
    </>
  )
}
