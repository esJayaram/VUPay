import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, ChevronDown, Github, Lock, QrCode, Receipt, Shield, Terminal, Zap } from 'lucide-react';
import { useWallet, AppView } from '../context/WalletContext';
import { site } from '../content/site';
import heroImage from '../assets/images/vupay_hero_fintech_1794042024468.jpg';
import merchantImage from '../assets/images/vupay_merchant_qr_1794042025025.jpg';
import securityImage from '../assets/images/vupay_security_vault_1794042025523.jpg';

const primaryButton = 'inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-500 transition-colors cursor-pointer';
const secondaryButton = 'inline-flex items-center justify-center gap-2 rounded-xl border border-slate-600 bg-slate-800 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-700 transition-colors cursor-pointer';
const sectionClass = 'mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24';
const featureIcons = { transfers: Zap, qr: QrCode, bills: Receipt, ledger: Shield };

export const LandingPage: React.FC = () => {
  const { setCurrentView, setActiveModal, currentUser, activeRole, loginAs } = useWallet();
  const [openFaq, setOpenFaq] = useState<string | null>(site.faqs[0].id);

  const openCustomerView = (view: AppView) => {
    if (!currentUser || activeRole !== 'user') loginAs('user');
    setCurrentView(view);
  };

  const openCustomerModal = (modal: 'send' | 'qr_scan') => {
    if (!currentUser || activeRole !== 'user') loginAs('user');
    setActiveModal(modal);
  };

  const featureActions = {
    transfers: { label: 'Try a transfer', run: () => openCustomerModal('send') },
    qr: { label: 'Try the QR demo', run: () => openCustomerModal('qr_scan') },
    bills: { label: 'Explore sample bills', run: () => openCustomerView('bills') },
    ledger: { label: 'View wallet and ledger', run: () => openCustomerView('wallet') },
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <section className="relative overflow-hidden bg-[#101B35] text-white">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(37,99,235,0.28),transparent_65%)] pointer-events-none" />
        <div className={sectionClass + ' relative grid gap-12 lg:grid-cols-12 lg:items-center'}>
          <div className="lg:col-span-7 space-y-6">
            <p className="text-sm font-semibold text-cyan-300">Digital wallet & payment sandbox</p>
            <h1 className="text-4xl font-extrabold tracking-tight leading-tight sm:text-5xl lg:text-6xl">
              {site.hero.title}{' '}
              <span className="text-cyan-300">{site.hero.highlight}</span>
            </h1>
            <p className="max-w-xl text-lg leading-relaxed text-slate-300">{site.hero.description}</p>
            <div className="flex flex-wrap gap-3">
              <button type="button" className={primaryButton} onClick={() => openCustomerView('dashboard')}>
                Open demo wallet <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button type="button" className={secondaryButton} onClick={() => setCurrentView('developer')}>
                <Terminal className="w-4 h-4 text-cyan-300" aria-hidden="true" /> Developer sandbox
              </button>
            </div>
            <button type="button" className="text-sm font-medium text-cyan-200 hover:text-white underline underline-offset-4 cursor-pointer" onClick={() => loginAs('admin')}>
              Explore the admin demo
            </button>
          </div>

          <div className="lg:col-span-5 mx-auto w-full max-w-md">
            <div className="overflow-hidden rounded-2xl border border-slate-600 bg-slate-900 shadow-2xl">
              <div className="relative h-44 overflow-hidden">
                <img src={heroImage} alt="Illustration of the VUPAY wallet on a smartphone" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 to-transparent" />
                <p className="absolute bottom-4 left-5 text-sm font-semibold text-white">Sample wallet</p>
              </div>
              <div className="space-y-5 p-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-700 pb-4">
                  <div>
                    <p className="text-sm text-slate-400">Example balance</p>
                    <p className="text-3xl font-bold tabular-nums">₹24,850.00</p>
                  </div>
                  <p className="rounded-lg bg-blue-950 px-3 py-1.5 text-sm text-cyan-300">arjun@vupay</p>
                </div>
                <div className="space-y-3">
                  <p className="text-sm font-semibold text-slate-300">Example activity</p>
                  <div className="flex justify-between gap-3 text-sm"><span>Split from Pooja Rao</span><span className="font-semibold text-emerald-400">+₹2,500.00</span></div>
                  <div className="flex justify-between gap-3 text-sm"><span>Arlo Artisan Cafe</span><span className="font-semibold text-slate-300">−₹320.00</span></div>
                </div>
                <button type="button" className={primaryButton + ' w-full'} onClick={() => openCustomerModal('send')}>
                  <Zap className="w-4 h-4" aria-hidden="true" /> Try a sample transfer
                </button>
                <p className="text-center text-xs text-slate-400">Illustrative balance and activity. No real funds.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className={sectionClass} aria-labelledby="features-title">
        <div className="mb-10 max-w-2xl">
          <h2 id="features-title" className="text-3xl font-extrabold tracking-tight sm:text-4xl">Explore wallet features</h2>
          <p className="mt-3 text-slate-600">Use sample information to try different payment journeys.</p>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          {site.features.map(feature => {
            const key = feature.id as keyof typeof featureActions;
            const Icon = featureIcons[key];
            const action = featureActions[key];
            return (
              <article key={feature.id} className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex flex-1 flex-col p-6 sm:p-7">
                  <div className="mb-4 flex items-center justify-between gap-4">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700"><Icon className="h-5 w-5" aria-hidden="true" /></div>
                    {feature.id === 'qr' && <img src={merchantImage} alt="Illustration of a merchant QR checkout" loading="lazy" className="h-11 w-24 rounded-lg object-cover" />}
                  </div>
                  <h3 className="text-xl font-bold text-slate-900">{feature.title}</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{feature.description}</p>
                  <button type="button" onClick={action.run} className="mt-5 inline-flex items-center gap-1.5 self-start text-sm font-semibold text-blue-700 hover:text-blue-900 cursor-pointer">
                    {action.label} <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section id="how-it-works" className="bg-white border-y border-slate-200" aria-labelledby="steps-title">
        <div className={sectionClass}>
          <h2 id="steps-title" className="mb-8 text-3xl font-extrabold tracking-tight">How the demo works</h2>
          <ol className="grid gap-6 md:grid-cols-3">
            {site.steps.map((step, index) => (
              <li key={step.title} className="rounded-2xl border border-slate-200 p-6">
                <span className="mb-4 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 font-bold text-white">{index + 1}</span>
                <h3 className="text-lg font-bold">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="security" className={sectionClass} aria-labelledby="security-title">
        <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
          <div>
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700"><Lock className="h-5 w-5" aria-hidden="true" /></div>
            <h2 id="security-title" className="text-3xl font-extrabold tracking-tight">Security and demo boundaries</h2>
            <ul className="mt-6 space-y-5">
              {site.security.map(item => (
                <li key={item.title} className="flex items-start gap-3">
                  <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-blue-700" aria-hidden="true" />
                  <div><h3 className="font-bold text-slate-900">{item.title}</h3><p className="mt-1 text-sm leading-relaxed text-slate-600">{item.description}</p></div>
                </li>
              ))}
            </ul>
          </div>
          <img src={securityImage} alt="Illustration of a digital security vault" loading="lazy" className="h-64 w-full rounded-2xl object-cover sm:h-80" />
        </div>
      </section>

      <section id="developer-api" className="bg-slate-900 text-white" aria-labelledby="developer-title">
        <div className={sectionClass + ' grid gap-8 lg:grid-cols-2 lg:items-center'}>
          <div className="space-y-4">
            <Terminal className="h-9 w-9 text-cyan-300" aria-hidden="true" />
            <h2 id="developer-title" className="text-3xl font-extrabold tracking-tight">Payment validation for developers</h2>
            <p className="text-slate-300 leading-relaxed">Review example request payloads, experiment with JSON responses, and inspect the wallet engine's amount, balance, spending-limit and idempotency checks.</p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button type="button" className={primaryButton} onClick={() => setCurrentView('developer')}>Open developer sandbox</button>
              <a href={site.repository} target="_blank" rel="noopener noreferrer" className={secondaryButton}><Github className="h-4 w-4" aria-hidden="true" /> View source code</a>
            </div>
          </div>
          <div className="min-w-0 overflow-hidden rounded-xl border border-slate-700 bg-slate-950 text-sm">
            <p className="border-b border-slate-700 px-4 py-3 text-slate-300 font-semibold">Sample transfer payload</p>
            <pre className="overflow-x-auto p-5 text-cyan-300">{JSON.stringify({ recipient: 'pooja@vupay', amount: 2500, currency: 'INR', description: 'Sample invoice' }, null, 2)}</pre>
            <p className="border-t border-slate-700 px-4 py-3 text-xs text-slate-400">Example JSON only. No live API endpoint is connected.</p>
          </div>
        </div>
      </section>

      <section id="faq" className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24" aria-labelledby="faq-title">
        <h2 id="faq-title" className="mb-8 text-3xl font-extrabold tracking-tight">Frequently asked questions</h2>
        <div className="space-y-3">
          {site.faqs.map(faq => {
            const isOpen = openFaq === faq.id;
            return (
              <div key={faq.id} className="rounded-xl border border-slate-200 bg-white shadow-sm">
                <h3>
                  <button type="button" id={'question-' + faq.id} aria-expanded={isOpen} aria-controls={'answer-' + faq.id} onClick={() => setOpenFaq(isOpen ? null : faq.id)} className="flex w-full items-center justify-between gap-3 rounded-xl px-5 py-4 text-left font-semibold hover:bg-slate-50 cursor-pointer">
                    {faq.question}<ChevronDown className={'h-5 w-5 shrink-0 text-slate-500 transition-transform ' + (isOpen ? 'rotate-180' : '')} aria-hidden="true" />
                  </button>
                </h3>
                <div id={'answer-' + faq.id} aria-labelledby={'question-' + faq.id} hidden={!isOpen} className="border-t border-slate-200 px-5 py-4 text-sm leading-relaxed text-slate-600">{faq.answer}</div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="bg-[#101B35] py-14 px-4 text-center text-white">
        <h2 className="text-3xl font-extrabold">Ready to explore the demo?</h2>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button type="button" className={primaryButton} onClick={() => openCustomerView('dashboard')}>Open demo wallet</button>
          <button type="button" className={secondaryButton} onClick={() => setCurrentView('developer')}>Explore developer tools</button>
        </div>
      </section>

      <footer className="border-t border-slate-800 bg-slate-950 py-12 text-sm text-slate-400">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div><p className="text-lg font-bold text-white">VU<span className="text-cyan-300">PAY</span></p><p className="mt-2 leading-relaxed">A digital wallet and payment validation demonstration.</p></div>
            <div><h2 className="mb-3 font-semibold text-white">Explore</h2><ul className="space-y-2"><li><a className="hover:text-white" href="#features">Wallet features</a></li><li><a className="hover:text-white" href="#how-it-works">How it works</a></li><li><a className="hover:text-white" href="#security">Security and demo boundaries</a></li></ul></div>
            <div><h2 className="mb-3 font-semibold text-white">Developers</h2><ul className="space-y-2"><li><button type="button" className="hover:text-white cursor-pointer" onClick={() => setCurrentView('developer')}>Developer sandbox</button></li><li><a className="hover:text-white" href={site.repository} target="_blank" rel="noopener noreferrer">GitHub repository</a></li><li><button type="button" className="hover:text-white cursor-pointer" onClick={() => loginAs('admin')}>Admin demo</button></li></ul></div>
            <div><h2 className="mb-3 font-semibold text-white">Help</h2><ul className="space-y-2"><li><a className="hover:text-white" href="#faq">Frequently asked questions</a></li><li><a className="hover:text-white" href={site.repository + '/issues'} target="_blank" rel="noopener noreferrer">Report an issue on GitHub</a></li></ul></div>
          </div>
          <div className="mt-8 border-t border-slate-800 pt-6 flex flex-col sm:flex-row gap-3 sm:justify-between text-xs"><p>© {new Date().getFullYear()} {site.brand} · {site.domain}</p><p>{site.demoNotice}</p></div>
        </div>
      </footer>
    </div>
  );
};
