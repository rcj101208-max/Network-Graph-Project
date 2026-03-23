import { useState, useEffect, useCallback } from 'react'

const STORAGE_KEY = 'network-crm-data'

const SAMPLE_DATA = {
  contacts: [
    {
      id: '1',
      name: 'Sarah Chen',
      email: 'sarah.chen@techcorp.com',
      phone: '+1 415-555-0192',
      company: 'TechCorp',
      title: 'VP of Engineering',
      tags: ['engineering', 'leadership'],
      notes: 'Met at SaaS Summit 2025. Key decision maker for platform tools.',
      linkedTo: ['2', '3'],
      createdAt: '2025-09-15',
    },
    {
      id: '2',
      name: 'Marcus Williams',
      email: 'marcus@investco.io',
      phone: '+1 212-555-0874',
      company: 'InvestCo',
      title: 'Partner',
      tags: ['investor', 'vc'],
      notes: 'Series B investor. Interested in enterprise SaaS.',
      linkedTo: ['1', '4'],
      createdAt: '2025-10-03',
    },
    {
      id: '3',
      name: 'Priya Patel',
      email: 'priya@designstudio.co',
      phone: '+1 650-555-0341',
      company: 'Design Studio',
      title: 'Creative Director',
      tags: ['design', 'branding'],
      notes: 'Referral from Sarah. Excellent UX work.',
      linkedTo: ['1'],
      createdAt: '2025-11-20',
    },
    {
      id: '4',
      name: 'James O\'Brien',
      email: 'james.obrien@salesforce.com',
      phone: '+1 628-555-0567',
      company: 'Salesforce',
      title: 'Enterprise Account Executive',
      tags: ['sales', 'enterprise'],
      notes: 'Partnership opportunity discussion ongoing.',
      linkedTo: ['2'],
      createdAt: '2026-01-08',
    },
  ],
  interactions: [
    {
      id: 'i1',
      contactId: '1',
      type: 'meeting',
      date: '2026-03-10',
      notes: 'Discussed Q2 roadmap and integration needs.',
    },
    {
      id: 'i2',
      contactId: '2',
      type: 'call',
      date: '2026-03-15',
      notes: 'Investor update call. Positive feedback on traction.',
    },
    {
      id: 'i3',
      contactId: '3',
      type: 'email',
      date: '2026-03-18',
      notes: 'Sent design brief for new landing page.',
    },
  ],
}

function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    // ignore
  }
  return SAMPLE_DATA
}

function saveData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

export function useCRM() {
  const [data, setData] = useState(() => loadData())

  useEffect(() => {
    saveData(data)
  }, [data])

  const addContact = useCallback((contact) => {
    const newContact = {
      ...contact,
      id: Date.now().toString(),
      linkedTo: [],
      createdAt: new Date().toISOString().split('T')[0],
    }
    setData(d => ({ ...d, contacts: [...d.contacts, newContact] }))
    return newContact
  }, [])

  const updateContact = useCallback((id, updates) => {
    setData(d => ({
      ...d,
      contacts: d.contacts.map(c => c.id === id ? { ...c, ...updates } : c),
    }))
  }, [])

  const deleteContact = useCallback((id) => {
    setData(d => ({
      contacts: d.contacts
        .filter(c => c.id !== id)
        .map(c => ({ ...c, linkedTo: c.linkedTo.filter(lid => lid !== id) })),
      interactions: d.interactions.filter(i => i.contactId !== id),
    }))
  }, [])

  const linkContacts = useCallback((idA, idB) => {
    setData(d => ({
      ...d,
      contacts: d.contacts.map(c => {
        if (c.id === idA && !c.linkedTo.includes(idB))
          return { ...c, linkedTo: [...c.linkedTo, idB] }
        if (c.id === idB && !c.linkedTo.includes(idA))
          return { ...c, linkedTo: [...c.linkedTo, idA] }
        return c
      }),
    }))
  }, [])

  const unlinkContacts = useCallback((idA, idB) => {
    setData(d => ({
      ...d,
      contacts: d.contacts.map(c => {
        if (c.id === idA) return { ...c, linkedTo: c.linkedTo.filter(id => id !== idB) }
        if (c.id === idB) return { ...c, linkedTo: c.linkedTo.filter(id => id !== idA) }
        return c
      }),
    }))
  }, [])

  const addInteraction = useCallback((interaction) => {
    const newInteraction = {
      ...interaction,
      id: `i${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
    }
    setData(d => ({ ...d, interactions: [...d.interactions, newInteraction] }))
  }, [])

  const deleteInteraction = useCallback((id) => {
    setData(d => ({ ...d, interactions: d.interactions.filter(i => i.id !== id) }))
  }, [])

  const getContactInteractions = useCallback((contactId) => {
    return data.interactions
      .filter(i => i.contactId === contactId)
      .sort((a, b) => new Date(b.date) - new Date(a.date))
  }, [data.interactions])

  return {
    contacts: data.contacts,
    interactions: data.interactions,
    addContact,
    updateContact,
    deleteContact,
    linkContacts,
    unlinkContacts,
    addInteraction,
    deleteInteraction,
    getContactInteractions,
  }
}
