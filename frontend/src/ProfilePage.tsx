import { useEffect, useState, type FormEvent } from 'react'
import type { AuthUser, ProfileDraft } from './types'

type Props = { user: AuthUser; onSave: (profile: ProfileDraft) => Promise<void> }

export default function ProfilePage({ user, onSave }: Props) {
  const [form, setForm] = useState({
    name: user.name,
    headline: user.headline || '',
    phone: user.phone || '',
    location: user.location || '',
  })
  const [skillsText, setSkillsText] = useState((user.skills || []).join(', '))
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    setForm({
      name: user.name,
      headline: user.headline || '',
      phone: user.phone || '',
      location: user.location || '',
    })
    setSkillsText((user.skills || []).join(', '))
  }, [user])

  async function submit(event: FormEvent) {
    event.preventDefault()
    setSaving(true)
    try {
      await onSave({
        ...form,
        skills: skillsText.split(',').map(skill => skill.trim()).filter(Boolean),
      })
    } finally {
      setSaving(false)
    }
  }

  return <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
    <div className="mb-6">
      <p className="text-xs font-bold uppercase text-cyan-800">Account settings</p>
      <h1 className="mt-1 text-3xl font-bold text-slate-900">Your profile</h1>
      <p className="mt-2 text-sm text-slate-600">Keep your contact details and professional summary current.</p>
    </div>
    <form onSubmit={submit} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="grid gap-1.5 text-sm font-semibold text-slate-700">Full name<input required maxLength={100} value={form.name} onChange={event => setForm({ ...form, name: event.target.value })} className="input" /></label>
        <label className="grid gap-1.5 text-sm font-semibold text-slate-700">Email address<input readOnly value={user.email} className="input cursor-not-allowed bg-slate-50 text-slate-500" /></label>
        <label className="grid gap-1.5 text-sm font-semibold text-slate-700 sm:col-span-2">Professional headline<input maxLength={120} placeholder="e.g. Product designer focused on accessible experiences" value={form.headline} onChange={event => setForm({ ...form, headline: event.target.value })} className="input" /></label>
        <label className="grid gap-1.5 text-sm font-semibold text-slate-700">Phone<input maxLength={40} type="tel" value={form.phone} onChange={event => setForm({ ...form, phone: event.target.value })} className="input" /></label>
        <label className="grid gap-1.5 text-sm font-semibold text-slate-700">Location<input maxLength={120} value={form.location} onChange={event => setForm({ ...form, location: event.target.value })} className="input" /></label>
        <label className="grid gap-1.5 text-sm font-semibold text-slate-700 sm:col-span-2">Skills, comma separated<input placeholder="React, TypeScript, Product design" value={skillsText} onChange={event => setSkillsText(event.target.value)} className="input" /></label>
      </div>
      <div className="mt-6 flex justify-end border-t border-slate-200 pt-5"><button disabled={saving} className="rounded-lg bg-[#10233f] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#183252] disabled:opacity-60">{saving ? 'Saving...' : 'Save profile'}</button></div>
    </form>
  </main>
}
