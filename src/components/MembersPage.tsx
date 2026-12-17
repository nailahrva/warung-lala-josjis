import React, { useState } from 'react';
import { Award, Edit2, Plus, Trash2, Users, X } from 'lucide-react';
import type { Member } from '../types';
import { PageHeader } from './PageHeader';

interface MembersPageProps {
  members: Member[];
  lowStockCount: number;
  onOpenSidebar: () => void;
  onBackToCashier: () => void;
  onAddMember: (data: Omit<Member, 'id'>) => void;
  onUpdateMember: (id: string, data: Omit<Member, 'id'>) => void;
  onDeleteMember: (id: string) => void;
}

const EMPTY_MEMBER: Omit<Member, 'id'> = {
  memberId: '',
  name: '',
  phone: '',
  points: 0,
};

export const MembersPage: React.FC<MembersPageProps> = ({
  members,
  lowStockCount,
  onOpenSidebar,
  onBackToCashier,
  onAddMember,
  onUpdateMember,
  onDeleteMember,
}) => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<Member, 'id'>>(EMPTY_MEMBER);

  const openAdd = () => {
    setEditingId(null);
    const nextNum = String(members.length + 1).padStart(3, '0');
    setForm({ ...EMPTY_MEMBER, memberId: `MBR-${nextNum}` });
    setIsFormOpen(true);
  };

  const openEdit = (m: Member) => {
    setEditingId(m.id);
    setForm({
      memberId: m.memberId,
      name: m.name,
      phone: m.phone,
      points: m.points,
    });
    setIsFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.memberId.trim()) return;
    if (editingId) {
      onUpdateMember(editingId, form);
    } else {
      onAddMember(form);
    }
    setIsFormOpen(false);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F5F4]">
      <PageHeader
        title="Member Data"
        subtitle={`${members.length} loyal customers • Connected to Cashier dropdown`}
        onOpenSidebar={onOpenSidebar}
        onBackToCashier={onBackToCashier}
        lowStockCount={lowStockCount}
        rightSlot={
          <button
            type="button"
            onClick={openAdd}
            className="flex h-10 items-center gap-1.5 rounded-xl bg-[#FBBF24] px-3.5 text-sm font-bold text-stone-900 shadow hover:bg-amber-300"
          >
            <Plus className="h-4 w-4" />
            <span>Add Member</span>
          </button>
        }
      />

      <main className="flex-1 p-3 sm:p-5">
        <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-xs">
          <table className="w-full min-w-[600px] border-collapse text-left text-sm">
            <thead className="bg-[#5A6528] text-xs font-bold uppercase tracking-wider text-white">
              <tr>
                <th className="px-4 py-3">Member ID</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Phone Number</th>
                <th className="px-4 py-3 text-center">Points</th>
                <th className="w-28 px-4 py-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {members.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-stone-400">
                    No members registered yet.
                  </td>
                </tr>
              ) : (
                members.map((m) => (
                  <tr key={m.id} className="hover:bg-stone-50">
                    <td className="px-4 py-3 font-mono text-xs font-bold text-[#48511F]">
                      {m.memberId}
                    </td>
                    <td className="px-4 py-3 font-bold text-stone-900">{m.name}</td>
                    <td className="px-4 py-3 font-mono text-xs text-stone-600">{m.phone}</td>
                    <td className="px-4 py-3 text-center">
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-0.5 text-xs font-extrabold text-amber-800">
                        <Award className="h-3.5 w-3.5" />
                        {m.points} pts
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(m)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-700 hover:bg-amber-100"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteMember(m.id)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-red-600 hover:bg-red-100"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </main>

      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between bg-[#6D7A32] px-5 py-3.5 text-white">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-[#FBBF24]" />
                <h2 className="text-base font-bold">
                  {editingId ? 'Edit Member' : 'Add Member'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#5A6528]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-5">
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-stone-600">
                  Member ID
                </label>
                <input
                  type="text"
                  required
                  value={form.memberId}
                  onChange={(e) => setForm({ ...form, memberId: e.target.value })}
                  className="h-10 w-full rounded-xl border border-stone-300 px-3 font-mono text-sm focus:border-[#6D7A32] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-stone-600">
                  Customer Name
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="h-10 w-full rounded-xl border border-stone-300 px-3 text-sm focus:border-[#6D7A32] focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-stone-600">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="h-10 w-full rounded-xl border border-stone-300 px-3 text-sm focus:border-[#6D7A32] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-stone-600">
                    Points
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.points}
                    onChange={(e) =>
                      setForm({ ...form, points: Math.max(0, Number(e.target.value)) })
                    }
                    className="h-10 w-full rounded-xl border border-stone-300 px-3 text-sm focus:border-[#6D7A32] focus:outline-none"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="rounded-xl border border-stone-300 px-4 py-2 text-sm font-semibold text-stone-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#6D7A32] px-5 py-2 text-sm font-bold text-white hover:bg-[#5A6528]"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
