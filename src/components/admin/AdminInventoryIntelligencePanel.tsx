import React, { useState, useEffect, useCallback } from 'react';
import {
  PackageCheck,
  AlertTriangle,
  Ban,
  CheckCircle2,
  BellRing,
  Search,
  RefreshCw,
  Edit3,
  Webhook,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  fetchAdminInventoryIntelligenceApi,
  updateAdminInventoryApi,
  notifyCompanyStockApi,
  triggerAdminN8nEventApi,
} from '../../services/api';

type StockFilter = 'all' | 'low' | 'expiring' | 'expired' | 'unavailable' | 'flagged';

export const AdminInventoryIntelligencePanel: React.FC = () => {
  const { language, t } = useApp();
  const [summary, setSummary] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [webhookEvents, setWebhookEvents] = useState<any[]>([]);
  const [filter, setFilter] = useState<StockFilter>('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);

  // Edit / Flag modal
  const [editing, setEditing] = useState<any>(null);
  const [editQty, setEditQty] = useState('0');
  const [editThresh, setEditThresh] = useState('25');
  const [editBatch, setEditBatch] = useState('');
  const [editExpiry, setEditExpiry] = useState('');
  const [editAvailability, setEditAvailability] = useState('Available');
  const [editListing, setEditListing] = useState('Active');
  const [editReason, setEditReason] = useState('');
  const [saving, setSaving] = useState(false);

  const loadInventory = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchAdminInventoryIntelligenceApi(language);
      if (res.ok) {
        setSummary(res.data.summary);
        setProducts(res.data.products || []);
        setWebhookEvents(res.data.webhookEvents || []);
      }
    } finally {
      setLoading(false);
    }
  }, [language]);

  useEffect(() => {
    loadInventory();
  }, [loadInventory]);

  const openEditModal = (p: any) => {
    setEditing(p);
    setEditQty(String(p.stockQuantity));
    setEditThresh(String(p.reorderThreshold));
    setEditBatch(p.batchNumber || '');
    setEditExpiry(p.expiryDate || '');
    setEditAvailability(p.availabilityStatus);
    setEditListing(p.listingStatus);
    setEditReason(p.adminFlagReason || '');
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const res = await updateAdminInventoryApi(editing.productId, {
        stockQuantity: Number(editQty),
        reorderThreshold: Number(editThresh),
        batchNumber: editBatch,
        expiryDate: editExpiry.trim() || null,
        availabilityStatus: editAvailability,
        listingStatus: editListing,
        adminFlagReason: editReason,
      });
      if (res.ok) {
        setBanner(`Updated inventory and listing control for ${editing.productName}.`);
        setEditing(null);
        await loadInventory();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleQuickListingToggle = async (p: any, nextListing: 'Active' | 'Flagged' | 'Disabled') => {
    const defaultReason =
      nextListing === 'Disabled'
        ? p.expiryState === 'Expired'
          ? 'Listing disabled by Admin due to expired batch'
          : 'Listing disabled pending verification / stock replenishment'
        : nextListing === 'Flagged'
          ? 'Flagged for batch expiry / low stock audit'
          : '';
    const res = await updateAdminInventoryApi(p.productId, {
      listingStatus: nextListing,
      adminFlagReason: defaultReason,
    });
    if (res.ok) {
      setBanner(`${p.productName} status changed to "${nextListing}".`);
      await loadInventory();
    }
  };

  const handleNotifyCompany = async (p: any) => {
    const res = await notifyCompanyStockApi(p.productId);
    if (res.ok) {
      setBanner(
        `Notified ${p.companyName} for ${p.productName} (${res.data.n8nEvent?.deliveryStatus || 'Recorded'}).`
      );
      await loadInventory();
    }
  };

  const handleRunScheduledDigest = async () => {
    const atRisk = products.filter(
      (p) => p.expiryState === 'Expired' || p.expiryState === 'Expiring Soon' || p.isLowStock || p.isUnavailable
    );
    const res = await triggerAdminN8nEventApi({
      eventType: 'inventory.daily_expiry_stock_digest',
      payload: {
        atRiskCount: atRisk.length,
        expiredCount: summary?.expiredCount || 0,
        expiringSoonCount: summary?.expiringSoonCount || 0,
        lowStockCount: summary?.lowStockCount || 0,
        products: atRisk.slice(0, 12).map((p) => ({
          productId: p.productId,
          sku: p.sku,
          company: p.companyName,
          stock: p.stockQuantity,
          expiryDate: p.expiryDate,
          state: p.expiryState,
        })),
      },
    });
    if (res.ok) {
      setBanner(`n8n stock & expiry digest triggered (${res.data.event?.deliveryStatus}).`);
      await loadInventory();
    }
  };

  const filtered = products.filter((p) => {
    if (filter === 'low' && !p.isLowStock) return false;
    if (filter === 'expiring' && p.expiryState !== 'Expiring Soon') return false;
    if (filter === 'expired' && p.expiryState !== 'Expired') return false;
    if (filter === 'unavailable' && !p.isUnavailable) return false;
    if (filter === 'flagged' && p.listingStatus === 'Active') return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        String(p.productName).toLowerCase().includes(q) ||
        String(p.companyName).toLowerCase().includes(q) ||
        String(p.sku).toLowerCase().includes(q) ||
        String(p.category).toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-emerald-950">
            {t.admin.enterprise.inventoryTitle}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {t.admin.enterprise.inventorySub}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={loadInventory}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 hover:border-emerald-400 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{t.retry}</span>
          </button>
          <button
            onClick={handleRunScheduledDigest}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer"
          >
            <Webhook className="w-4 h-4" />
            <span>Trigger n8n Expiry Digest</span>
          </button>
        </div>
      </div>

      {banner && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center justify-between">
          <span>{banner}</span>
          <button onClick={() => setBanner(null)} className="font-bold hover:underline cursor-pointer">
            {t.common.close}
          </button>
        </div>
      )}

      {/* KPI Cards */}
      {summary && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { label: 'Catalog SKUs', val: summary.totalCatalogProducts, cls: 'text-emerald-950' },
            { label: 'Expired Batches', val: summary.expiredCount, cls: 'text-rose-700' },
            { label: 'Expiring <=30d', val: summary.expiringSoonCount, cls: 'text-amber-700' },
            { label: 'Low Stock', val: summary.lowStockCount, cls: 'text-amber-700' },
            { label: 'Out of Stock / Unavail.', val: summary.outOfStockOrUnavailableCount, cls: 'text-rose-700' },
            { label: 'Flagged / Disabled', val: summary.flaggedOrDisabledCount, cls: 'text-slate-800' },
          ].map((k) => (
            <div key={k.label} className="bg-white border border-slate-200 rounded-2xl p-4">
              <p className="text-[11px] font-semibold text-slate-500">{k.label}</p>
              <p className={`text-2xl font-extrabold font-mono tabular-nums mt-1 ${k.cls}`}>{k.val}</p>
            </div>
          ))}
        </div>
      )}

      {/* Filter Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'all', label: 'All Catalog' },
            { id: 'expired', label: `Expired (${summary?.expiredCount || 0})` },
            { id: 'expiring', label: `Expiring Soon (${summary?.expiringSoonCount || 0})` },
            { id: 'low', label: `Low Stock (${summary?.lowStockCount || 0})` },
            { id: 'unavailable', label: `Unavailable (${summary?.outOfStockOrUnavailableCount || 0})` },
            { id: 'flagged', label: `Flagged / Disabled (${summary?.flaggedOrDisabledCount || 0})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id as StockFilter)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition ${
                filter === tab.id ? 'bg-emerald-700 text-white' : 'bg-slate-100 text-slate-700 hover:bg-emerald-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search SKU, product, company..."
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-hidden focus:border-emerald-600"
          />
        </div>
      </div>

      {/* Product Inventory & Expiry Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-emerald-950 text-white">
              <tr>
                <th className="py-3 px-4 font-semibold">Product & SKU</th>
                <th className="py-3 px-4 font-semibold">Partner Company</th>
                <th className="py-3 px-4 font-semibold">Stock / Min</th>
                <th className="py-3 px-4 font-semibold">Batch & Expiry</th>
                <th className="py-3 px-4 font-semibold">Availability</th>
                <th className="py-3 px-4 font-semibold">Listing Control</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((p) => (
                <tr key={p.productId} className="hover:bg-emerald-50/40">
                  <td className="py-3 px-4">
                    <p className="font-bold text-slate-900">{p.productName}</p>
                    <p className="text-[11px] text-slate-500 font-mono">
                      {p.sku} · {p.category}
                    </p>
                  </td>
                  <td className="py-3 px-4">
                    <p className="font-semibold text-slate-800">{p.companyName}</p>
                    {p.lastCompanyNotifiedAt && (
                      <p className="text-[10px] text-emerald-700">
                        Notified {String(p.lastCompanyNotifiedAt).slice(0, 10)}
                      </p>
                    )}
                  </td>
                  <td className="py-3 px-4 font-mono">
                    <span className={`font-extrabold ${p.stockQuantity <= p.reorderThreshold ? 'text-rose-700' : 'text-slate-900'}`}>
                      {p.stockQuantity}
                    </span>
                    <span className="text-slate-400"> / {p.reorderThreshold}</span>
                  </td>
                  <td className="py-3 px-4">
                    <p className="font-mono text-[11px] text-slate-600">{p.batchNumber || '—'}</p>
                    {p.expiryDate ? (
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 mt-0.5 rounded border text-[10px] font-bold ${
                          p.expiryState === 'Expired'
                            ? 'bg-rose-50 text-rose-800 border-rose-200'
                            : p.expiryState === 'Expiring Soon'
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        }`}
                      >
                        {p.expiryDate}{' '}
                        {p.daysUntilExpiry !== null &&
                          (p.daysUntilExpiry < 0
                            ? `(${Math.abs(p.daysUntilExpiry)}d expired)`
                            : `(${p.daysUntilExpiry}d left)`)}
                      </span>
                    ) : (
                      <span className="text-[11px] text-slate-400">Non-Perishable</span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-0.5 rounded border font-semibold whitespace-nowrap ${
                        p.availabilityStatus === 'Available'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : p.availabilityStatus === 'Low Stock'
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : 'bg-rose-50 text-rose-800 border-rose-200'
                      }`}
                    >
                      {p.availabilityStatus}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-0.5 rounded border font-semibold ${
                        p.listingStatus === 'Active'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : p.listingStatus === 'Flagged'
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : 'bg-rose-50 text-rose-800 border-rose-200'
                      }`}
                    >
                      {p.listingStatus}
                    </span>
                    {p.adminFlagReason && (
                      <p className="text-[10px] text-slate-500 max-w-[170px] truncate mt-0.5" title={p.adminFlagReason}>
                        {p.adminFlagReason}
                      </p>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap space-x-1">
                    <button
                      onClick={() => openEditModal(p)}
                      className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold cursor-pointer inline-flex items-center gap-1"
                    >
                      <Edit3 className="w-3 h-3" /> Edit
                    </button>
                    <button
                      onClick={() => handleNotifyCompany(p)}
                      className="px-2 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 font-semibold cursor-pointer inline-flex items-center gap-1"
                    >
                      <BellRing className="w-3 h-3" /> Notify
                    </button>
                    {p.listingStatus !== 'Disabled' ? (
                      <button
                        onClick={() => handleQuickListingToggle(p, 'Disabled')}
                        className="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 font-semibold cursor-pointer inline-flex items-center gap-1"
                      >
                        <Ban className="w-3 h-3" /> Disable
                      </button>
                    ) : (
                      <button
                        onClick={() => handleQuickListingToggle(p, 'Active')}
                        className="px-2 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-semibold cursor-pointer inline-flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3 h-3" /> Enable
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* n8n Automation Event Log */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5">
        <h3 className="text-sm font-extrabold text-emerald-950 mb-3 flex items-center gap-2">
          <PackageCheck className="w-4 h-4 text-emerald-700" />
          <span>Company Notification & n8n Automation Delivery Log</span>
        </h3>
        {webhookEvents.length === 0 ? (
          <p className="text-xs text-slate-400">No company notification events dispatched yet.</p>
        ) : (
          <div className="space-y-2 max-h-56 overflow-y-auto">
            {webhookEvents.map((ev) => (
              <div key={ev.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs flex items-center justify-between gap-4">
                <div>
                  <p className="font-bold text-slate-900">
                    {ev.event_type} {ev.company_name ? `· ${ev.company_name}` : ''}
                  </p>
                  <p className="text-[11px] text-slate-500">Status: {ev.delivery_status}</p>
                </div>
                <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                  {String(ev.created_at).slice(0, 16)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Edit Inventory / Flag Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-emerald-200 max-w-lg w-full p-6 space-y-4">
            <div className="flex items-start justify-between pb-3 border-b border-slate-100">
              <div>
                <span className="text-[11px] font-mono text-slate-400">{editing.sku}</span>
                <h3 className="text-lg font-extrabold text-emerald-950">{editing.productName}</h3>
                <p className="text-xs text-slate-500">{editing.companyName}</p>
              </div>
              <button onClick={() => setEditing(null)} className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Stock Quantity</label>
                  <input
                    type="number"
                    min={0}
                    value={editQty}
                    onChange={(e) => setEditQty(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Reorder Threshold</label>
                  <input
                    type="number"
                    min={1}
                    value={editThresh}
                    onChange={(e) => setEditThresh(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Batch Number</label>
                  <input
                    type="text"
                    value={editBatch}
                    onChange={(e) => setEditBatch(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Expiry Date (Blank if durable)</label>
                  <input
                    type="date"
                    value={editExpiry}
                    onChange={(e) => setEditExpiry(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Availability Status</label>
                  <select
                    value={editAvailability}
                    onChange={(e) => setEditAvailability(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    <option value="Available">Available</option>
                    <option value="Low Stock">Low Stock</option>
                    <option value="Out of Stock">Out of Stock</option>
                    <option value="Unavailable">Unavailable</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Admin Listing Status</label>
                  <select
                    value={editListing}
                    onChange={(e) => setEditListing(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    <option value="Active">Active</option>
                    <option value="Flagged">Flagged (Audit Warning)</option>
                    <option value="Disabled">Disabled (Hidden from Farmers)</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1 flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600" /> Admin Compliance Note / Flag Reason
                </label>
                <input
                  type="text"
                  value={editReason}
                  onChange={(e) => setEditReason(e.target.value)}
                  placeholder="e.g. Expired batch quarantined pending fresh stock certificate"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 font-semibold cursor-pointer"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold cursor-pointer disabled:opacity-60"
                >
                  {saving ? t.common.saving : 'Save Inventory Control'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
