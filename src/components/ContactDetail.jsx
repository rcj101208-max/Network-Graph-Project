import { useState } from 'react'
import {
  Mail, Phone, Building2, Tag, Pencil, Trash2,
  Plus, Link2, Unlink, MessageSquare, PhoneCall, Users, Calendar
} from 'lucide-react'

const INTERACTION_ICONS = {
  meeting: Calendar,
  call: PhoneCall,
  email: Mail,
  note: MessageSquare,
}

const INTERACTION_LABELS = {
  meeting: 'Meeting',
  call: 'Call',
  email: 'Email',
  note: 'Note',
}

function Avatar({ name, id, size = 'lg' }) {
  const COLORS = ['bg-indigo-500','bg-purple-500','bg-pink-500','bg-rose-500','bg-orange-500','bg-teal-500']
  let hash = 0
  for (const ch of id) hash = (hash * 31 + ch.charCodeAt(0)) & 0xffff
  const color = COLORS[hash % COLORS.length]
  const initials = name.split(' ').map(p => p[0]).join('').toUpperCase().slice(0, 2)
  const sizeClass = size === 'lg' ? 'w-16 h-16 text-xl' : 'w-8 h-8 text-xs'
  return (
    <div className={`${sizeClass} ${color} rounded-full flex items-center justify-center font-bold text-white shrink-0`}>
      {initials}
    </div>
  )
}

export default function ContactDetail({
  contact, contacts, interactions,
  onEdit, onDelete, onAddInteraction, onDeleteInteraction, onLink, onUnlink
}) {
  const [logOpen, setLogOpen] = useState(false)
  const [linkOpen, setLinkOpen] = useState(false)
  const [interactionForm, setInteractionForm] = useState({ type: 'meeting', notes: '' })

  const linkedContacts = contacts.filter(c => contact.linkedTo.includes(c.id))
  const unlinkableContacts = contacts.filter(c =>
    c.id !== contact.id && !contact.linkedTo.includes(c.id)
  )

  function handleLogSubmit(e) {
    e.preventDefault()
    if (!interactionForm.notes.trim()) return
    onAddInteraction({ contactId: contact.id, ...interactionForm })
    setInteractionForm({ type: 'meeting', notes: '' })
    setLogOpen(false)
  }

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-start gap-4">
        <Avatar name={contact.name} id={contact.id} />
        <div className="flex-1 min-w-0">
          <h2 className="text-2xl font-semibold text-white">{contact.name}</h2>
          <p className="text-slate-400">{contact.title} at {contact.company}</p>
          <p className="text-xs text-slate-500 mt-1">Added {contact.createdAt}</p>
        </div>
        <div className="flex gap-2 shrink-0">
          <button
            onClick={() => onEdit(contact)}
            className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-300 transition-colors"
          >
            <Pencil size={13} /> Edit
          </button>
          <button
            onClick={() => { if (confirm(`Delete ${contact.name}?`)) onDelete(contact.id) }}
            className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-red-700 text-slate-300 hover:text-white transition-colors"
          >
            <Trash2 size={13} /> Delete
          </button>
        </div>
      </div>

      {/* Contact info */}
      <div className="bg-slate-800 rounded-xl p-4 space-y-3">
        <InfoRow icon={Mail} label={contact.email} href={`mailto:${contact.email}`} />
        <InfoRow icon={Phone} label={contact.phone} href={`tel:${contact.phone}`} />
        <InfoRow icon={Building2} label={contact.company} />
        {contact.tags.length > 0 && (
          <div className="flex items-center gap-2">
            <Tag size={14} className="text-slate-400 shrink-0" />
            <div className="flex flex-wrap gap-1">
              {contact.tags.map(tag => (
                <span key={tag} className="text-xs bg-slate-700 text-slate-300 px-2 py-0.5 rounded-full">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Notes */}
      {contact.notes && (
        <div className="bg-slate-800 rounded-xl p-4">
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-2">Notes</p>
          <p className="text-sm text-slate-300 leading-relaxed">{contact.notes}</p>
        </div>
      )}

      {/* Connections */}
      <div className="bg-slate-800 rounded-xl p-4">
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">
            <Users size={13} className="inline mr-1" />
            Connections ({linkedContacts.length})
          </p>
          {unlinkableContacts.length > 0 && (
            <button
              onClick={() => setLinkOpen(!linkOpen)}
              className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
            >
              <Link2 size={12} /> Add link
            </button>
          )}
        </div>

        {linkOpen && (
          <div className="mb-3 p-3 bg-slate-700/50 rounded-lg">
            <p className="text-xs text-slate-400 mb-2">Link to:</p>
            <div className="space-y-1 max-h-36 overflow-y-auto">
              {unlinkableContacts.map(c => (
                <button
                  key={c.id}
                  onClick={() => { onLink(contact.id, c.id); setLinkOpen(false) }}
                  className="w-full text-left text-xs px-2 py-1.5 rounded hover:bg-slate-600 text-slate-300"
                >
                  {c.name} <span className="text-slate-500">· {c.company}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {linkedContacts.length === 0 ? (
          <p className="text-sm text-slate-500">No connections yet</p>
        ) : (
          <div className="space-y-2">
            {linkedContacts.map(c => (
              <div key={c.id} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Avatar name={c.name} id={c.id} size="sm" />
                  <div>
                    <p className="text-sm text-slate-200">{c.name}</p>
                    <p className="text-xs text-slate-500">{c.title} · {c.company}</p>
                  </div>
                </div>
                <button
                  onClick={() => onUnlink(contact.id, c.id)}
                  className="text-slate-500 hover:text-red-400 transition-colors"
                  title="Remove link"
                >
                  <Unlink size={13} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Interaction log */}
      <div className="bg-slate-800 rounded-xl p-4">
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">
            Interaction Log ({interactions.length})
          </p>
          <button
            onClick={() => setLogOpen(!logOpen)}
            className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
          >
            <Plus size={12} /> Log interaction
          </button>
        </div>

        {logOpen && (
          <form onSubmit={handleLogSubmit} className="mb-4 p-3 bg-slate-700/50 rounded-lg space-y-3">
            <div className="flex gap-2">
              {['meeting', 'call', 'email', 'note'].map(type => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setInteractionForm(f => ({ ...f, type }))}
                  className={`text-xs px-2.5 py-1 rounded-full capitalize transition-colors ${
                    interactionForm.type === type
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-600 text-slate-300 hover:bg-slate-500'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
            <textarea
              value={interactionForm.notes}
              onChange={e => setInteractionForm(f => ({ ...f, notes: e.target.value }))}
              placeholder="What happened?"
              rows={2}
              className="w-full bg-slate-700 text-sm text-slate-200 rounded-lg px-3 py-2 outline-none focus:ring-1 focus:ring-indigo-500 placeholder-slate-500 resize-none"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setLogOpen(false)} className="text-xs text-slate-400 hover:text-slate-200 px-3 py-1">
                Cancel
              </button>
              <button type="submit" className="text-xs bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1 rounded-md">
                Save
              </button>
            </div>
          </form>
        )}

        {interactions.length === 0 ? (
          <p className="text-sm text-slate-500">No interactions logged yet</p>
        ) : (
          <div className="space-y-3">
            {interactions.map(i => {
              const Icon = INTERACTION_ICONS[i.type] || MessageSquare
              return (
                <div key={i.id} className="flex gap-3 group">
                  <div className="w-7 h-7 rounded-full bg-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                    <Icon size={13} className="text-slate-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-slate-300 capitalize">{INTERACTION_LABELS[i.type]}</span>
                      <span className="text-xs text-slate-500">{i.date}</span>
                    </div>
                    <p className="text-sm text-slate-400 mt-0.5">{i.notes}</p>
                  </div>
                  <button
                    onClick={() => onDeleteInteraction(i.id)}
                    className="opacity-0 group-hover:opacity-100 text-slate-600 hover:text-red-400 transition-all shrink-0"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

function InfoRow({ icon: Icon, label, href }) {
  const content = (
    <div className="flex items-center gap-2">
      <Icon size={14} className="text-slate-400 shrink-0" />
      <span className="text-sm text-slate-300">{label}</span>
    </div>
  )
  if (href) {
    return <a href={href} className="hover:text-indigo-400 transition-colors block">{content}</a>
  }
  return <div>{content}</div>
}
