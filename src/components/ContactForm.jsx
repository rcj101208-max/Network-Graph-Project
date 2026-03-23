import { useState } from 'react'
import { X } from 'lucide-react'

export default function ContactForm({ contact, onSave, onCancel }) {
  const [form, setForm] = useState({
    name: contact?.name ?? '',
    email: contact?.email ?? '',
    phone: contact?.phone ?? '',
    company: contact?.company ?? '',
    title: contact?.title ?? '',
    tags: contact?.tags?.join(', ') ?? '',
    notes: contact?.notes ?? '',
  })

  function set(field, value) {
    setForm(f => ({ ...f, [field]: value }))
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!form.name.trim()) return
    onSave({
      ...form,
      tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
    })
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-slate-800 rounded-2xl shadow-2xl w-full max-w-lg border border-slate-700">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700">
          <h2 className="text-base font-semibold text-white">
            {contact ? 'Edit Contact' : 'New Contact'}
          </h2>
          <button onClick={onCancel} className="text-slate-400 hover:text-white">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Full Name *" value={form.name} onChange={v => set('name', v)} required />
            <Field label="Company" value={form.company} onChange={v => set('company', v)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Title / Role" value={form.title} onChange={v => set('title', v)} />
            <Field label="Email" value={form.email} onChange={v => set('email', v)} type="email" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Phone" value={form.phone} onChange={v => set('phone', v)} />
            <Field label="Tags (comma-separated)" value={form.tags} onChange={v => set('tags', v)} placeholder="e.g. investor, sales" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={e => set('notes', e.target.value)}
              rows={3}
              placeholder="How did you meet? What to remember?"
              className="w-full bg-slate-700 text-sm text-slate-200 rounded-lg px-3 py-2 outline-none focus:ring-1 focus:ring-indigo-500 placeholder-slate-500 resize-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button type="button" onClick={onCancel} className="px-4 py-2 text-sm text-slate-400 hover:text-white transition-colors">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 text-sm bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-medium transition-colors">
              {contact ? 'Save Changes' : 'Add Contact'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function Field({ label, value, onChange, type = 'text', required, placeholder }) {
  return (
    <div>
      <label className="block text-xs font-medium text-slate-400 mb-1">{label}</label>
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        required={required}
        placeholder={placeholder}
        className="w-full bg-slate-700 text-sm text-slate-200 rounded-lg px-3 py-2 outline-none focus:ring-1 focus:ring-indigo-500 placeholder-slate-500"
      />
    </div>
  )
}
