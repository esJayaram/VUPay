import React, { useState } from 'react';
import { Check, Copy, Github, Play, Terminal } from 'lucide-react';
import { site } from '../content/site';

const examples = {
  transfer: { label: 'Wallet transfer example', method: 'POST', path: '/api/v1/wallet/transfer', payload: { recipient: 'pooja@vupay', amount: 2500, currency: 'INR', description: 'Sample invoice' } },
  bills: { label: 'Bill payment example', method: 'POST', path: '/api/v1/bills/pay', payload: { biller: 'Sample electricity biller', consumerId: 'TEST-001', amount: 1450, category: 'electricity' } },
  ledger: { label: 'Ledger balance example', method: 'GET', path: '/api/v1/ledger/balance', payload: { vupayId: 'arjun@vupay', ledgerType: 'sample_history' } },
  idempotency: { label: 'Idempotency example', method: 'POST', path: '/api/v1/idempotency/verify', payload: { idempotencyKey: 'idem_sample_001' } },
};

type Example = keyof typeof examples;
type Tab = 'overview' | 'sandbox' | 'architecture';

const quickstart = `// Run inside the VUPAY project, not against a live API.
import { validateRecipientIdentifier, formatINR } from './src/utils/walletEngine';

const recipient = validateRecipientIdentifier('pooja@vupay');
console.log(recipient.isValid); // true
console.log(formatINR(2500));   // ₹2,500.00`;

const tabs: { id: Tab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'sandbox', label: 'JSON sandbox' },
  { id: 'architecture', label: 'Validation architecture' },
];

export const DeveloperApiView: React.FC = () => {
  const [tab, setTab] = useState<Tab>('overview');
  const [endpoint, setEndpoint] = useState<Example>('transfer');
  const [payload, setPayload] = useState(JSON.stringify(examples.transfer.payload, null, 2));
  const [response, setResponse] = useState<{ status: 'valid' | 'invalid'; body: unknown } | null>(null);
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');

  const chooseEndpoint = (value: Example) => {
    setEndpoint(value);
    setPayload(JSON.stringify(examples[value].payload, null, 2));
    setResponse(null);
  };

  const runExample = () => {
    try {
      const data: unknown = JSON.parse(payload);
      if (typeof data !== 'object' || data === null || Array.isArray(data)) throw new Error('Enter a JSON object.');
      setResponse({ status: 'valid', body: { example: endpoint, simulated: true, message: 'JSON parsed successfully. No payment or network request was made.', payload_echo: data } });
    } catch {
      setResponse({ status: 'invalid', body: { simulated: true, error: 'Enter a valid JSON object and try again.' } });
    }
  };

  const copyExample = async () => {
    try {
      await navigator.clipboard.writeText(quickstart);
      setCopyState('copied');
    } catch {
      setCopyState('failed');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">VUPAY developer sandbox</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">Inspect local wallet validation logic and explore illustrative payment request formats.</p>
        </div>
        <a href={site.repository} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-700"><Github className="h-4 w-4" aria-hidden="true" /> Source repository</a>
      </header>
      <nav aria-label="Developer sections" className="flex flex-wrap gap-2 border-b border-slate-200">
        {tabs.map(item => <button type="button" key={item.id} aria-pressed={tab === item.id} onClick={() => setTab(item.id)} className={'rounded-t-lg px-4 py-3 text-sm font-semibold cursor-pointer ' + (tab === item.id ? 'border-b-2 border-blue-600 bg-white text-blue-700' : 'text-slate-600 hover:bg-slate-100')}>{item.label}</button>)}
      </nav>
      {tab === 'overview' && (
        <div className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-xl font-bold">About the developer tools</h2>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600">The project contains a browser-based wallet demo, transaction checks and sample ledger utilities. The JSON sandbox displays locally generated examples; the listed paths are illustrative and are not deployed payment endpoints.</p>
            <button type="button" onClick={() => setTab('sandbox')} className="mt-4 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 cursor-pointer">Open JSON sandbox</button>
          </section>
          <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-700 bg-slate-950 text-white">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-700 px-5 py-3">
              <h2 className="font-semibold">Local TypeScript example</h2>
              <button type="button" className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm hover:bg-slate-800 cursor-pointer" onClick={copyExample}>{copyState === 'copied' ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}{copyState === 'copied' ? 'Copied' : 'Copy'}</button>
            </div>
            <pre className="overflow-x-auto p-5 text-sm leading-relaxed text-cyan-300">{quickstart}</pre>
            {copyState === 'failed' && <p role="status" className="px-5 pb-4 text-sm text-amber-200">Clipboard unavailable. Select and copy the code manually.</p>}
          </section>
        </div>
      )}
      {tab === 'sandbox' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="min-w-0 space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-xl font-bold">Example request</h2>
            <div>
              <label htmlFor="example-endpoint" className="mb-2 block text-sm font-semibold">Choose an example</label>
              <select id="example-endpoint" value={endpoint} onChange={event => chooseEndpoint(event.target.value as Example)} className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm">
                {Object.entries(examples).map(([id, example]) => <option key={id} value={id}>{example.label}</option>)}
              </select>
              <p className="mt-2 break-words font-mono text-xs text-slate-500">{examples[endpoint].method} {examples[endpoint].path} (illustrative)</p>
            </div>
            <div>
              <label htmlFor="request-json" className="mb-2 block text-sm font-semibold">JSON request body</label>
              <textarea id="request-json" rows={10} value={payload} onChange={event => { setPayload(event.target.value); setResponse(null); }} spellCheck={false} className="w-full rounded-xl bg-slate-900 p-4 font-mono text-sm text-cyan-300" />
            </div>
            <button type="button" onClick={runExample} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 p-3 text-sm font-semibold text-white hover:bg-blue-500 cursor-pointer"><Play className="h-4 w-4" aria-hidden="true" /> Run local example</button>
          </section>
          <section className="min-w-0 rounded-2xl border border-slate-700 bg-slate-950 p-6 text-white">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-700 pb-4">
              <h2 className="text-xl font-bold">Example response</h2>
              {response && <span className={response.status === 'valid' ? 'text-sm text-emerald-300' : 'text-sm text-rose-300'}>{response.status === 'valid' ? 'Valid JSON' : 'Invalid JSON'}</span>}
            </div>
            <div aria-live="polite">{response ? <pre className="overflow-x-auto py-4 text-sm leading-relaxed text-slate-200">{JSON.stringify(response.body, null, 2)}</pre> : <div className="py-16 text-center text-sm text-slate-400"><Terminal className="mx-auto mb-3 h-8 w-8" aria-hidden="true" /> Run a local example to see the response.</div>}</div>
          </section>
        </div>
      )}
      {tab === 'architecture' && (
        <section className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-xl font-bold">Wallet engine concepts</h2>
          <div><h3 className="font-semibold">Transaction validation</h3><p className="mt-1 text-sm leading-relaxed text-slate-600">The local validation function checks positive finite amounts, frozen accounts, available balances, configured spending limits, and duplicate successful transaction keys.</p></div>
          <div><h3 className="font-semibold">Ledger balance</h3><p className="mt-1 text-sm leading-relaxed text-slate-600">The balance utility aggregates successful credit and debit records against a starting balance. The demonstration is not a production accounting ledger.</p></div>
          <div><h3 className="font-semibold">Risk and verification</h3><p className="mt-1 text-sm leading-relaxed text-slate-600">Example risk-scoring, PIN and verification functions demonstrate control concepts only. No live banking, production identity verification, or settlement service is connected.</p></div>
          <a href={site.repository + '/tree/main/src/utils'} target="_blank" rel="noopener noreferrer" className="inline-flex text-sm font-semibold text-blue-700 hover:underline">Read the wallet engine source</a>
        </section>
      )}
    </div>
  );
};
