import { useState } from 'react'
import { useCRM } from './store/useCRM'
import ContactList from './components/ContactList'
import ContactDetail from './components/ContactDetail'
import ContactForm from './components/ContactForm'
import NetworkGraph from './components/NetworkGraph'
import { Users, Network, Plus } from 'lucide-react'

export default function App() {
  const crm = useCRM()
  const [view, setView] = useState('contacts') // 'contacts' | 'graph'
  const [selectedId, setSelectedId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [editingContact, setEditingContact] = useState(null)

  const selectedContact = crm.contacts.find(c => c.id === selectedId)

  function handleSave(data) {
    if (editingContact) {
      crm.updateContact(editingContact.id, data)
    } else {
      crm.addContact(data)
    }
    setShowForm(false)
    setEditingContact(null)
  }

  function handleEdit(contact) {
    setEditingContact(contact)
    setShowForm(true)
  }

  function handleDelete(id) {
    crm.deleteContact(id)
    if (selectedId === id) setSelectedId(null)
  }

  return (
    <div className="flex flex-col h-screen bg-slate-900 text-slate-100">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 bg-slate-800 border-b border-slate-700 shrink-0">
        <div className="flex items-center gap-3">
          <Network className="text-indigo-400" size={24} />
          <h1 className="text-xl font-semibold tracking-tight">Network CRM</h1>
          <span className="text-xs bg-slate-700 text-slate-400 px-2 py-0.5 rounded-full">
            {crm.contacts.length} contacts
          </span>
        </div>
        <nav className="flex gap-1">
          <button
            onClick={() => setView('contacts')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
              view === 'contacts'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-white hover:bg-slate-700'
            }`}
          >
            <Users size={15} />
            Contacts
          </button>
          <button
            onClick={() => setView('graph')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
              view === 'graph'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-white hover:bg-slate-700'
            }`}
          >
            <Network size={15} />
            Graph
          </button>
        </nav>
      </header>

      {/* Body */}
      <div className="flex flex-1 overflow-hidden">
        {view === 'contacts' && (
          <>
            {/* Sidebar: contact list */}
            <aside className="w-72 shrink-0 flex flex-col border-r border-slate-700 bg-slate-850 overflow-hidden">
              <div className="p-3 border-b border-slate-700">
                <button
                  onClick={() => { setEditingContact(null); setShowForm(true) }}
                  className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium py-2 rounded-lg transition-colors"
                >
                  <Plus size={15} />
                  Add Contact
                </button>
              </div>
              <ContactList
                contacts={crm.contacts}
                selectedId={selectedId}
                onSelect={setSelectedId}
              />
            </aside>

            {/* Main: contact detail or empty state */}
            <main className="flex-1 overflow-y-auto">
              {selectedContact ? (
                <ContactDetail
                  contact={selectedContact}
                  contacts={crm.contacts}
                  interactions={crm.getContactInteractions(selectedContact.id)}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  onAddInteraction={crm.addInteraction}
                  onDeleteInteraction={crm.deleteInteraction}
                  onLink={crm.linkContacts}
                  onUnlink={crm.unlinkContacts}
                />
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-slate-500">
                  <Users size={48} className="mb-4 opacity-30" />
                  <p className="text-lg">Select a contact to view details</p>
                  <p className="text-sm mt-1">or add a new one</p>
                </div>
              )}
            </main>
          </>
        )}

        {view === 'graph' && (
          <main className="flex-1 overflow-hidden">
            <NetworkGraph
              contacts={crm.contacts}
              onSelectContact={(id) => { setSelectedId(id); setView('contacts') }}
            />
          </main>
        )}
      </div>

      {/* Contact form modal */}
      {showForm && (
        <ContactForm
          contact={editingContact}
          onSave={handleSave}
          onCancel={() => { setShowForm(false); setEditingContact(null) }}
        />
      )}
    </div>
  )
}
