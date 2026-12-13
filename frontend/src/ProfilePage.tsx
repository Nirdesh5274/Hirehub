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
      <nav className="mb-1 text-xs font-medium text-zinc-500">Workspace <span className="px-1 text-zinc-300">/</span><span className="text-zinc-700">Profile</span></nav>
      <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">Your profile</h1>
      <p className="mt-1 text-sm text-zinc-600">Keep your contact details and professional summary current.</p>
    </div>
    <form onSubmit={submit} className="rounded-lg border border-zinc-200/90 bg-white p-4 sm:p-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="grid gap-1.5 text-xs font-medium text-zinc-700">Full name<input required maxLength={100} value={form.name} onChange={event => setForm({ ...form, name: event.target.value })} className="input" /></label>
        <label className="grid gap-1.5 text-xs font-medium text-zinc-700">Email address<input readOnly value={user.email} className="input cursor-not-allowed bg-zinc-50 text-zinc-500" /></label>
        <label className="grid gap-1.5 text-xs font-medium text-zinc-700 sm:col-span-2">Professional headline<input maxLength={120} placeholder="e.g. Product designer focused on accessible experiences" value={form.headline} onChange={event => setForm({ ...form, headline: event.target.value })} className="input" /></label>
        <label className="grid gap-1.5 text-xs font-medium text-zinc-700">Phone<input maxLength={40} type="tel" value={form.phone} onChange={event => setForm({ ...form, phone: event.target.value })} className="input" /></label>
        <label className="grid gap-1.5 text-xs font-medium text-zinc-700">Location<input maxLength={120} value={form.location} onChange={event => setForm({ ...form, location: event.target.value })} className="input" /></label>
        <label className="grid gap-1.5 text-xs font-medium text-zinc-700 sm:col-span-2">Skills, comma separated<input placeholder="React, TypeScript, Product design" value={skillsText} onChange={event => setSkillsText(event.target.value)} className="input" /></label>
      </div>
      <div className="mt-6 flex justify-end border-t border-zinc-200 pt-4"><button disabled={saving} className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-60">{saving ? 'Saving...' : 'Save profile'}</button></div>
    </form>
  </main>
}
