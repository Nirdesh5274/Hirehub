import { useState, type FormEvent } from 'react'
import type { Application, OfferDraft } from './types'

type Props = {
  app: Application
  onClose: () => void
  onSave: (offer: OfferDraft) => Promise<void>
}

function dateAfter(days: number) {
  const date = new Date(Date.now() + days * 24 * 60 * 60 * 1000)
  return new Date(date.getTime() - date.getTimezoneOffset() * 60 * 1000).toISOString().slice(0, 10)
}

export default function OfferModal({ app, onClose, onSave }: Props) {
  const [form, setForm] = useState({ amount: app.offer ? String(app.offer.amount) : '', currency: app.offer?.currency || 'INR' as OfferDraft['currency'], expiresAt: app.offer && new Date(app.offer.expiresAt) > new Date(dateAfter(1)) ? new Date(app.offer.expiresAt).toISOString().slice(0, 10) : dateAfter(7), message: app.offer?.message || '' })
  const [saving, setSaving] = useState(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    setSaving(true)
    try {
      await onSave({ ...form, amount: Number(form.amount) })
    } finally {
      setSaving(false)
    }
  }

  return <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-slate-950/60 p-4">
    <section role="dialog" aria-modal="true" aria-labelledby="offer-title" className="my-auto max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-lg border border-zinc-200 bg-white p-5 shadow-lg sm:p-6">
      <div className="mb-5 flex items-start justify-between gap-4"><div><p className="text-xs font-medium text-zinc-500">Offer details</p><h2 id="offer-title" className="mt-1 text-lg font-semibold tracking-tight text-zinc-950">Offer for {app.candidate.name}</h2><p className="mt-1 text-sm text-zinc-600">{app.job.title} · {app.job.company}</p></div><button type="button" onClick={onClose} aria-label="Close offer dialog" className="grid h-8 w-8 shrink-0 place-items-center rounded-md text-zinc-500 hover:bg-zinc-100">×</button></div>
      <form onSubmit={submit} className="grid gap-4">
        <div className="grid gap-4 sm:grid-cols-[1fr_130px]"><label className="grid gap-1.5 text-xs font-medium text-zinc-700">Annual offer amount<input required type="number" min="0" step="1" value={form.amount} onChange={event => setForm({ ...form, amount: event.target.value })} className="input tabular-nums" placeholder="e.g. 1200000" /></label><label className="grid gap-1.5 text-xs font-medium text-zinc-700">Currency<select value={form.currency} onChange={event => setForm({ ...form, currency: event.target.value as OfferDraft['currency'] })} className="input"><option value="INR">INR</option><option value="USD">USD</option><option value="EUR">EUR</option><option value="GBP">GBP</option></select></label></div>
        <label className="grid gap-1.5 text-xs font-medium text-zinc-700">Respond by<input required type="date" min={dateAfter(1)} value={form.expiresAt} onChange={event => setForm({ ...form, expiresAt: event.target.value })} className="input" /></label>
        <label className="grid gap-1.5 text-xs font-medium text-zinc-700">Offer details<textarea maxLength={1000} rows={4} value={form.message} onChange={event => setForm({ ...form, message: event.target.value })} className="input h-auto resize-y py-3" placeholder="Add role terms, start date, benefits, or next steps" /></label>
        <p className="text-xs leading-5 text-zinc-500">The candidate will receive this offer in My Applications and can accept or decline before the response date.</p>
        <div className="flex justify-end gap-2 border-t border-zinc-200 pt-4"><button type="button" onClick={onClose} className="rounded-md border border-zinc-300 px-3 py-2 text-xs font-medium text-zinc-700">Cancel</button><button disabled={saving} className="rounded-md bg-zinc-900 px-3 py-2 text-xs font-medium text-white disabled:opacity-60">{saving ? 'Sending...' : 'Send offer'}</button></div>
      </form>
    </section>
  </div>
}
