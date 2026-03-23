import { useState } from 'react'
import { Search } from 'lucide-react'

function initials(name) {
  return name.split(' ').map(p => p[0]).join('').toUpperCase().slice(0, 2)
}

const AVATAR_COLORS = [
  'bg-indigo-500', 'bg-purple-500', 'bg-pink-500', 'bg-rose-500',
  'bg-orange-500', 'bg-amber-500', 'bg-teal-500', 'bg-cyan-500',
]

function avatarColor(id) {
  let hash = 0
  for (const ch of id) hash = (hash * 31 + ch.charCodeAt(0)) & 0xffff
  return AVATAR_COLORS[hash % AVATAR_COLORS.length]
}

export default function ContactList({ contacts, selectedId, onSelect }) {
  const [query, setQuery] = useState('')

  const filtered = contacts.filter(c => {
    if (!query) return true
    const q = query.toLowerCase()
    return (
      c.name.toLowerCase().includes(q) ||
      c.company.toLowerCase().includes(q) ||
      c.title.toLowerCase().includes(q) ||
      c.tags.some(t => t.includes(q))
    )
  })

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <div className="px-3 py-2">
        <div className="flex items-center gap-2 bg-slate-700 rounded-lg px-3 py-1.5">
          <Search size={13} className="text-slate-400 shrink-0" />
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search contacts…"
            className="bg-transparent text-sm text-slate-200 placeholder-slate-500 outline-none w-full"
          />
        </div>
      </div>
      <ul className="flex-1 overflow-y-auto px-2 pb-2 space-y-0.5">
        {filtered.length === 0 && (
          <li className="text-center text-slate-500 text-sm py-8">No contacts found</li>
        )}
        {filtered.map(c => (
          <li key={c.id}>
            <button
              onClick={() => onSelect(c.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors ${
                selectedId === c.id
                  ? 'bg-indigo-600/30 border border-indigo-500/40'
                  : 'hover:bg-slate-700/60 border border-transparent'
              }`}
            >
              <div className={`w-9 h-9 rounded-full shrink-0 flex items-center justify-center text-xs font-bold text-white ${avatarColor(c.id)}`}>
                {initials(c.name)}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-100 truncate">{c.name}</p>
                <p className="text-xs text-slate-400 truncate">{c.title} · {c.company}</p>
              </div>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
