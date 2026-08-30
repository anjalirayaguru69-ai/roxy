import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Contact,
  getSavedContacts,
  saveContacts,
  sanitizePhoneNumber,
} from '../utils/phoneController';
import {
  X,
  Phone,
  MessageSquare,
  UserPlus,
  Trash2,
  Search,
  BookUser,
  Check,
} from 'lucide-react';

interface ContactsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCallContact?: (phone: string) => void;
  onWhatsAppContact?: (phone: string) => void;
}

export const ContactsModal: React.FC<ContactsModalProps> = ({
  isOpen,
  onClose,
  onCallContact,
  onWhatsAppContact,
}) => {
  const [contacts, setContacts] = useState<Contact[]>(getSavedContacts);
  const [searchQuery, setSearchQuery] = useState('');
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newRel, setNewRel] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  if (!isOpen) return null;

  const handleAddContact = () => {
    if (!newName.trim() || !newPhone.trim()) return;
    const formatted = sanitizePhoneNumber(newPhone.trim());
    const newContact: Contact = {
      id: Date.now().toString(),
      name: newName.trim(),
      phone: formatted,
      relationship: newRel.trim() || undefined,
    };
    const updated = [newContact, ...contacts];
    setContacts(updated);
    saveContacts(updated);
    setNewName('');
    setNewPhone('');
    setNewRel('');
    setIsAdding(false);
  };

  const handleDeleteContact = (id: string) => {
    const updated = contacts.filter((c) => c.id !== id);
    setContacts(updated);
    saveContacts(updated);
  };

  const filteredContacts = contacts.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.phone.includes(searchQuery) ||
      (c.relationship && c.relationship.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-xl">
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 16 }}
        transition={{ duration: 0.2 }}
        className="w-full max-w-lg max-h-[85vh] overflow-y-auto rounded-3xl glass-panel p-6 shadow-2xl text-white flex flex-col gap-5 border border-pink-500/30"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl glass-panel flex items-center justify-center border-pink-500/30 text-pink-400 bg-pink-500/10">
              <BookUser className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-wide">Phone Contacts (फोन संपर्क)</h2>
              <p className="text-[11px] text-white/50">Roxy नाम बोलते ही कॉल और WhatsApp करेगी</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-white/60 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Bar & Add Button */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="नाम या नंबर खोजें..."
              className="w-full pl-9 pr-3 py-2.5 rounded-2xl glass-panel text-xs text-white placeholder-white/40 focus:outline-none focus:border-pink-500 transition-colors"
            />
          </div>
          <button
            onClick={() => setIsAdding(!isAdding)}
            className="px-3.5 py-2.5 rounded-2xl bg-pink-500/20 hover:bg-pink-500/30 border border-pink-500/40 text-pink-300 text-xs font-semibold flex items-center gap-1.5 transition-all"
          >
            <UserPlus className="w-4 h-4" />
            <span>Add</span>
          </button>
        </div>

        {/* Add Contact Inline Form */}
        {isAdding && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="p-4 rounded-2xl glass-panel border border-pink-500/30 bg-pink-500/5 flex flex-col gap-3"
          >
            <span className="text-xs font-bold text-pink-300 uppercase tracking-wider">नया संपर्क जोड़ें</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="नाम (e.g. Rahul, Boss)"
                className="px-3 py-2 rounded-xl glass-panel text-xs text-white placeholder-white/40 focus:outline-none focus:border-pink-500"
              />
              <input
                type="tel"
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                placeholder="मोबाइल नंबर (e.g. 9876543210)"
                className="px-3 py-2 rounded-xl glass-panel text-xs text-white placeholder-white/40 focus:outline-none focus:border-pink-500"
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={newRel}
                onChange={(e) => setNewRel(e.target.value)}
                placeholder="रिश्ता या उपनाम (Optional: Friend, Brother, Work)"
                className="flex-1 px-3 py-2 rounded-xl glass-panel text-xs text-white placeholder-white/40 focus:outline-none focus:border-pink-500"
              />
              <button
                onClick={handleAddContact}
                className="px-4 py-2 rounded-xl bg-pink-500 hover:bg-pink-600 text-white text-xs font-bold flex items-center gap-1 shadow-lg shadow-pink-500/20"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Save</span>
              </button>
            </div>
          </motion.div>
        )}

        {/* Contacts List */}
        <div className="flex flex-col gap-2 max-h-64 overflow-y-auto pr-1">
          {filteredContacts.length === 0 ? (
            <div className="p-6 text-center text-xs text-white/40">
              कोई संपर्क नहीं मिला। ऊपर 'Add' पर क्लिक करके नया नंबर जोड़ें।
            </div>
          ) : (
            filteredContacts.map((contact) => (
              <div
                key={contact.id}
                className="p-3 rounded-2xl glass-panel glass-panel-hover flex items-center justify-between gap-3 border border-white/10"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-white truncate">{contact.name}</span>
                    {contact.relationship && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/10 text-white/60 font-mono">
                        {contact.relationship}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] font-mono text-pink-300/80">{contact.phone}</p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {/* Direct Call */}
                  <a
                    href={`tel:${contact.phone}`}
                    className="p-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 transition-colors border border-emerald-500/30"
                    title="Direct Phone Call"
                  >
                    <Phone className="w-3.5 h-3.5" />
                  </a>

                  {/* Direct WhatsApp */}
                  <a
                    href={`https://wa.me/${contact.phone.replace(/[^\d]/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-xl bg-green-500/20 hover:bg-green-500/30 text-green-300 transition-colors border border-green-500/30"
                    title="Open WhatsApp Chat"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                  </a>

                  {/* Delete */}
                  <button
                    onClick={() => handleDeleteContact(contact.id)}
                    className="p-2 rounded-xl hover:bg-rose-500/20 text-white/40 hover:text-rose-300 transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer info */}
        <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[11px] text-white/50">
          <span>{contacts.length} संपर्क्स सेव हैं</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl glass-panel text-white hover:bg-white/10 font-medium"
          >
            Done
          </button>
        </div>
      </motion.div>
    </div>
  );
};
