import React, { useState, useEffect } from 'react';
import {
  ClipboardList,
  Phone,
  MessageCircle,
  Clock,
  RefreshCw,
  Loader2,
  CheckCircle2,
  User,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CustomerRequirement } from '../../types';
import {
  fetchCustomerRequirements,
  updateCustomerRequirementStatus,
} from '../../services/supabase';

export const CustomerRequirementsInbox: React.FC = () => {
  const { cloudUser } = useApp();
  const [requirements, setRequirements] = useState<CustomerRequirement[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'contacted' | 'fulfilled'>('all');

  const loadData = async () => {
    setIsLoading(true);
    const list = await fetchCustomerRequirements(cloudUser?.id);
    setRequirements(list);
    setIsLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [cloudUser?.id]);

  const handleStatusChange = async (id: string, nextStatus: CustomerRequirement['status']) => {
    setRequirements((prev) => prev.map((r) => (r.id === id ? { ...r, status: nextStatus } : r)));
    await updateCustomerRequirementStatus(id, nextStatus, cloudUser?.id);
  };

  const filtered = requirements.filter((r) =>
    statusFilter === 'all' ? true : r.status === statusFilter
  );

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <ClipboardList className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">
              Customer Requirements & Custom Requests ({requirements.length})
            </h3>
            <p className="text-xs text-slate-500">
              Submitted directly by customers from your Store App (/store).
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex bg-slate-100 p-0.5 rounded-lg text-xs">
            {(['all', 'pending', 'contacted', 'fulfilled'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1 rounded-md font-bold capitalize cursor-pointer ${
                  statusFilter === st
                    ? 'bg-white text-indigo-700 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={loadData}
            className="p-2 text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg border border-slate-200 cursor-pointer"
            title="Refresh Requirements"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="py-12 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
          <span>Loading customer requirements...</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-12 text-center text-xs text-slate-400 space-y-2">
          <ClipboardList className="w-10 h-10 mx-auto opacity-40" />
          <p>No customer requirements found for this filter yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filtered.map((req) => (
            <div
              key={req.id}
              className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="text-sm font-extrabold text-slate-900">
                    {req.requirementTitle}
                  </h4>
                  <div className="text-xs text-slate-600 flex items-center gap-1.5 mt-0.5">
                    <User className="w-3.5 h-3.5 text-indigo-600" />
                    <span className="font-bold">{req.customerName}</span>
                    <span className="font-mono text-slate-500">({req.customerPhone})</span>
                  </div>
                </div>
                <select
                  value={req.status}
                  onChange={(e) =>
                    handleStatusChange(req.id, e.target.value as CustomerRequirement['status'])
                  }
                  className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border cursor-pointer ${
                    req.status === 'fulfilled'
                      ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                      : req.status === 'contacted'
                      ? 'bg-amber-100 text-amber-800 border-amber-200'
                      : 'bg-indigo-100 text-indigo-800 border-indigo-200'
                  }`}
                >
                  <option value="pending">Pending</option>
                  <option value="contacted">Contacted</option>
                  <option value="fulfilled">Fulfilled</option>
                </select>
              </div>

              <div className="flex flex-wrap gap-2 text-[11px]">
                {req.category && (
                  <span className="px-2 py-0.5 bg-white border border-slate-200 rounded font-medium text-slate-700">
                    Category: {req.category}
                  </span>
                )}
                {req.preferredSize && (
                  <span className="px-2 py-0.5 bg-white border border-slate-200 rounded font-medium text-slate-700">
                    Size: {req.preferredSize}
                  </span>
                )}
                {req.budget && (
                  <span className="px-2 py-0.5 bg-white border border-slate-200 rounded font-mono font-semibold text-emerald-700">
                    Budget: ₹{req.budget}
                  </span>
                )}
              </div>

              {req.notes && (
                <p className="text-xs text-slate-600 italic bg-white p-2 rounded-lg border border-slate-200">
                  "{req.notes}"
                </p>
              )}

              <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {new Date(req.createdAt).toLocaleString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
                <div className="flex items-center gap-1.5">
                  <a
                    href={`tel:${req.customerPhone}`}
                    className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold rounded-lg flex items-center gap-1"
                  >
                    <Phone className="w-3 h-3" />
                    <span>Call</span>
                  </a>
                  <a
                    href={`https://wa.me/91${req.customerPhone.replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(
                      `Hi ${req.customerName}, regarding your requirement "${req.requirementTitle}"...`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold rounded-lg flex items-center gap-1"
                  >
                    <MessageCircle className="w-3 h-3" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
