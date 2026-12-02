import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  FileSignature,
  Plus,
  Download,
  PenTool,
  History,
  CheckCircle2,
  Clock,
  Building2,
  X,
  RefreshCw,
  Star,
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import { useApp } from '../../context/AppContext';
import {
  fetchAdminAgreementsApi,
  createAdminAgreementApi,
  signAdminAgreementApi,
  updateAdminAgreementStatusApi,
} from '../../services/api';

export const AdminAgreementsPanel: React.FC = () => {
  const { authUser, t } = useApp();
  const [companies, setCompanies] = useState<any[]>([]);
  const [agreements, setAgreements] = useState<any[]>([]);
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);

  // Create modal state
  const [showCreate, setShowCreate] = useState(false);
  const [companyId, setCompanyId] = useState('');
  const [agreementYear, setAgreementYear] = useState(new Date().getFullYear());
  const [annualFee, setAnnualFee] = useState('180000');
  const [commissionPercent, setCommissionPercent] = useState('6.0');
  const [referralFee, setReferralFee] = useState('50');
  const [effectiveFrom, setEffectiveFrom] = useState(`${new Date().getFullYear()}-01-01`);
  const [effectiveTo, setEffectiveTo] = useState(`${new Date().getFullYear()}-12-31`);
  const [termsSummary, setTermsSummary] = useState(
    'Annual partner company marketplace listing agreement including commission settlement, qualifying referral payouts, and product batch expiry compliance across Karnataka.'
  );
  const [creating, setCreating] = useState(false);

  // Signing modal state
  const [signingAgreement, setSigningAgreement] = useState<any>(null);
  const [signerRole, setSignerRole] = useState<'admin' | 'company'>('admin');
  const [signerName, setSignerName] = useState('');
  const [sigMode, setSigMode] = useState<'draw' | 'type'>('draw');
  const [typedSignature, setTypedSignature] = useState('');
  const [signing, setSigning] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const hasDrawnRef = useRef(false);

  // History modal/drawer filter
  const [selectedHistoryAgrId, setSelectedHistoryAgrId] = useState<string | null>(null);

  const loadAgreements = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchAdminAgreementsApi();
      if (res.ok) {
        setCompanies(res.data.companies || []);
        setAgreements(res.data.agreements || []);
        setHistory(res.data.history || []);
        if (!companyId && res.data.companies?.length > 0) {
          setCompanyId(res.data.companies[0].id);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [companyId]);

  useEffect(() => {
    loadAgreements();
  }, [loadAgreements]);

  const openSignModal = (agr: any, role: 'admin' | 'company') => {
    setSigningAgreement(agr);
    setSignerRole(role);
    setSignerName(role === 'admin' ? authUser?.full_name || 'AgriMitra State Admin' : agr.contact_name || '');
    setTypedSignature(role === 'admin' ? authUser?.full_name || '' : agr.contact_name || '');
    setSigMode('draw');
    hasDrawnRef.current = false;
    setTimeout(() => {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
      }
    }, 30);
  };

  const getPointerPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) * canvas.width) / rect.width,
      y: ((e.clientY - rect.top) * canvas.height) / rect.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawingRef.current = true;
    hasDrawnRef.current = true;
    const pos = getPointerPos(e);
    ctx.strokeStyle = '#064e3b';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    const pos = getPointerPos(e);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    drawingRef.current = false;
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    hasDrawnRef.current = false;
  };

  const handleCreateAgreement = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setBanner(null);
    try {
      const res = await createAdminAgreementApi({
        companyId,
        agreementYear: Number(agreementYear),
        annualFee: Number(annualFee),
        commissionPercent: Number(commissionPercent),
        referralFeePerOrder: Number(referralFee),
        termsSummary,
        effectiveFrom,
        effectiveTo,
      });
      if (res.ok) {
        setShowCreate(false);
        setBanner(`Agreement ${res.data.agreementNumber} created cleanly.`);
        await loadAgreements();
      } else {
        setBanner(res.data?.message || t.common.errorGeneric);
      }
    } finally {
      setCreating(false);
    }
  };

  const handleSubmitSignature = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signingAgreement) return;
    let signatureData = typedSignature.trim();
    if (sigMode === 'draw' && canvasRef.current) {
      if (!hasDrawnRef.current) {
        setBanner('Please draw a signature in the pad or switch to Typed E-Signature.');
        return;
      }
      signatureData = canvasRef.current.toDataURL('image/png');
    }
    if (!signatureData || !signerName.trim()) {
      setBanner('Signer name and signature are required.');
      return;
    }

    setSigning(true);
    try {
      const res = await signAdminAgreementApi(signingAgreement.id, {
        signerRole,
        signerName: signerName.trim(),
        signatureData,
      });
      if (res.ok) {
        setBanner(
          `${signerRole === 'admin' ? 'Administrator' : 'Company Representative'} signature recorded for ${signingAgreement.agreement_number} (${res.data.status}).`
        );
        setSigningAgreement(null);
        await loadAgreements();
      } else {
        setBanner(res.data?.message || t.common.errorGeneric);
      }
    } finally {
      setSigning(false);
    }
  };

  const handleStatusChange = async (agrId: string, nextStatus: string) => {
    const res = await updateAdminAgreementStatusApi(agrId, { status: nextStatus });
    if (res.ok) {
      setBanner(`Agreement status updated to ${nextStatus}.`);
      await loadAgreements();
    }
  };

  const handleDownloadPdf = (agr: any) => {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const pageWidth = doc.internal.pageSize.getWidth();

    // Header band
    doc.setFillColor(6, 78, 59);
    doc.rect(0, 0, pageWidth, 84, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('AGRIMITRA AI — ANNUAL PARTNERSHIP AGREEMENT', 40, 38);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Agreement No: ${agr.agreement_number}  |  Status: ${agr.status}`, 40, 60);

    // Body details
    let y = 114;
    doc.setTextColor(15, 23, 42);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('1. Partner Company & Platform Parties', 40, y);
    y += 18;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(`Partner Company: ${agr.company_name}`, 48, y);
    y += 16;
    doc.text(`GSTIN: ${agr.gstin || 'N/A'}   |   Contact: ${agr.contact_name} (${agr.contact_email})`, 48, y);
    y += 16;
    doc.text(`Platform Operator: AgriMitra AI Smart Agriculture Platform (Karnataka)`, 48, y);
    y += 16;
    doc.text(`Effective Term: ${agr.effective_from} to ${agr.effective_to} (FY ${agr.agreement_year})`, 48, y);

    y += 28;
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('2. Commercial Fee & Revenue Schedule', 40, y);
    y += 20;
    doc.setFillColor(241, 245, 249);
    doc.rect(40, y - 12, pageWidth - 80, 56, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text(`Annual Partnership Fee: INR ${Number(agr.annual_fee).toLocaleString('en-IN')}`, 52, y + 6);
    doc.text(`Marketplace Commission: ${agr.commission_percent}% per completed order`, 52, y + 22);
    doc.text(`Qualifying Referral Fee: INR ${Number(agr.referral_fee_per_order).toLocaleString('en-IN')} per qualified farmer referral`, 52, y + 38);

    y += 68;
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('3. Terms, Compliance & Expiry Obligations', 40, y);
    y += 18;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    const wrappedTerms = doc.splitTextToSize(
      agr.terms_summary || 'Standard AgriMitra annual marketplace partnership terms apply.',
      pageWidth - 88
    );
    doc.text(wrappedTerms, 48, y);
    y += wrappedTerms.length * 14 + 26;

    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('4. Digital Execution & Verification Signatures', 40, y);
    y += 20;

    // Two-column signature boxes
    const boxW = (pageWidth - 100) / 2;
    doc.setDrawColor(203, 213, 225);
    doc.rect(40, y, boxW, 115);
    doc.rect(60 + boxW, y, boxW, 115);

    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text('Authorized Administrator', 50, y + 18);
    doc.text('Partner Company Representative', 70 + boxW, y + 18);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    if (agr.admin_signature_data && String(agr.admin_signature_data).startsWith('data:image/')) {
      try {
        doc.addImage(agr.admin_signature_data, 'PNG', 50, y + 26, 130, 46);
      } catch {
        doc.text('[Admin Digital E-Sign]', 50, y + 52);
      }
    } else {
      doc.text(agr.admin_signature_data || 'Pending Signature', 50, y + 52);
    }
    doc.text(`Signed By: ${agr.admin_signed_by || 'Pending'}`, 50, y + 88);
    doc.text(`Timestamp: ${agr.admin_signed_at ? String(agr.admin_signed_at).slice(0, 19) : '—'}`, 50, y + 102);

    if (agr.company_signature_data && String(agr.company_signature_data).startsWith('data:image/')) {
      try {
        doc.addImage(agr.company_signature_data, 'PNG', 70 + boxW, y + 26, 130, 46);
      } catch {
        doc.text('[Company Digital E-Sign]', 70 + boxW, y + 52);
      }
    } else {
      doc.text(agr.company_signature_data || 'Pending Signature', 70 + boxW, y + 52);
    }
    doc.text(`Signed By: ${agr.company_rep_name || 'Pending'}`, 70 + boxW, y + 88);
    doc.text(`Timestamp: ${agr.company_signed_at ? String(agr.company_signed_at).slice(0, 19) : '—'}`, 70 + boxW, y + 102);

    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(`Generated by AgriMitra AI Administrator Console on ${new Date().toISOString().slice(0, 19)} UTC`, 40, 800);

    doc.save(`${agr.agreement_number}.pdf`);
  };

  const activeCount = agreements.filter((a) => a.status === 'Active').length;
  const pendingCount = agreements.filter((a) => String(a.status).includes('Pending')).length;
  const activeFees = agreements
    .filter((a) => a.status === 'Active')
    .reduce((s, a) => s + Number(a.annual_fee || 0), 0);

  const visibleHistory = selectedHistoryAgrId
    ? history.filter((h) => h.agreement_id === selectedHistoryAgrId)
    : history;

  const badgeStyle = (status: string) => {
    if (status === 'Active') return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    if (status.includes('Pending')) return 'bg-amber-50 text-amber-800 border-amber-200';
    if (status === 'Expired' || status === 'Terminated') return 'bg-rose-50 text-rose-800 border-rose-200';
    return 'bg-slate-100 text-slate-700 border-slate-200';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-emerald-950">
            {t.admin.enterprise.agreementsTitle}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {t.admin.enterprise.agreementsSub}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={loadAgreements}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 hover:border-emerald-400 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{t.retry}</span>
          </button>
          <button
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Generate Annual Agreement</span>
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

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <p className="text-xs font-semibold text-slate-500">Registered Partner Companies</p>
          <p className="text-3xl font-extrabold text-emerald-950 font-mono tabular-nums mt-1.5">{companies.length}</p>
          <p className="text-[11px] text-slate-400 mt-1">Integrated Agri-input & machinery partners</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <p className="text-xs font-semibold text-slate-500">Active Signed Agreements</p>
          <p className="text-3xl font-extrabold text-emerald-950 font-mono tabular-nums mt-1.5">{activeCount}</p>
          <p className="text-[11px] text-slate-400 mt-1">Executed by both Admin & Company Rep</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <p className="text-xs font-semibold text-slate-500">Pending Signatures</p>
          <p className="text-3xl font-extrabold text-amber-700 font-mono tabular-nums mt-1.5">{pendingCount}</p>
          <p className="text-[11px] text-slate-400 mt-1">Awaiting Admin or Company counter-sign</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <p className="text-xs font-semibold text-slate-500">Active Annual Partnership Fees</p>
          <p className="text-2xl font-extrabold text-emerald-950 font-mono tabular-nums mt-1.5">
            ₹{activeFees.toLocaleString('en-IN')}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">Annualized contracted fee revenue</p>
        </div>
      </div>

      {/* Agreements Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-emerald-950 text-white">
              <tr>
                <th className="py-3 px-4 font-semibold">Agreement No.</th>
                <th className="py-3 px-4 font-semibold">Company</th>
                <th className="py-3 px-4 font-semibold">Annual Fee</th>
                <th className="py-3 px-4 font-semibold">Commission</th>
                <th className="py-3 px-4 font-semibold">Referral Fee</th>
                <th className="py-3 px-4 font-semibold">Admin Sign</th>
                <th className="py-3 px-4 font-semibold">Company Sign</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {agreements.map((agr) => (
                <tr key={agr.id} className="hover:bg-emerald-50/40">
                  <td className="py-3 px-4 font-mono font-bold text-emerald-950 whitespace-nowrap">
                    {agr.agreement_number}
                    <span className="block text-[10px] font-normal text-slate-400">
                      {agr.effective_from} → {agr.effective_to}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <p className="font-bold text-slate-900">{agr.company_name}</p>
                    <div className="flex items-center gap-2 text-[11px] text-slate-500">
                      <span>{agr.contact_name}</span>
                      {(() => {
                        const compMeta = companies.find((c) => c.id === agr.company_id);
                        if (!compMeta || !compMeta.total_reviews) return null;
                        return (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-800 font-mono font-semibold text-[10px]">
                            <Star className="w-2.5 h-2.5 text-amber-400 fill-amber-400" />
                            {Number(compMeta.overall_rating).toFixed(1)} ({compMeta.verified_reviews_count})
                          </span>
                        );
                      })()}
                    </div>
                  </td>
                  <td className="py-3 px-4 font-mono font-bold text-slate-800 whitespace-nowrap">
                    ₹{Number(agr.annual_fee).toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-700">{agr.commission_percent}%</td>
                  <td className="py-3 px-4 font-mono text-slate-700">₹{agr.referral_fee_per_order}/order</td>
                  <td className="py-3 px-4">
                    {agr.admin_signed_at ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" /> {String(agr.admin_signed_at).slice(0, 10)}
                      </span>
                    ) : (
                      <button
                        onClick={() => openSignModal(agr, 'admin')}
                        disabled={agr.status === 'Terminated'}
                        className="px-2.5 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold cursor-pointer inline-flex items-center gap-1 disabled:opacity-50"
                      >
                        <PenTool className="w-3 h-3" /> Sign Admin
                      </button>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    {agr.company_signed_at ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" /> {String(agr.company_signed_at).slice(0, 10)}
                      </span>
                    ) : (
                      <button
                        onClick={() => openSignModal(agr, 'company')}
                        disabled={agr.status === 'Terminated'}
                        className="px-2.5 py-1 rounded-lg bg-sky-700 hover:bg-sky-800 text-white font-semibold cursor-pointer inline-flex items-center gap-1 disabled:opacity-50"
                      >
                        <Building2 className="w-3 h-3" /> Company Sign
                      </button>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-0.5 rounded border font-semibold whitespace-nowrap ${badgeStyle(agr.status)}`}>
                      {agr.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap space-x-1.5">
                    <button
                      onClick={() => handleDownloadPdf(agr)}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-emerald-100 text-slate-800 font-semibold cursor-pointer inline-flex items-center gap-1"
                    >
                      <Download className="w-3 h-3" /> PDF
                    </button>
                    <button
                      onClick={() => setSelectedHistoryAgrId(selectedHistoryAgrId === agr.id ? null : agr.id)}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold cursor-pointer inline-flex items-center gap-1"
                    >
                      <History className="w-3 h-3" /> Log
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Agreement History Timeline */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5">
        <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100">
          <h2 className="text-sm font-extrabold text-emerald-950 flex items-center gap-2">
            <Clock className="w-4 h-4 text-emerald-700" />
            <span>Agreement Signing & Lifecycle History</span>
          </h2>
          {selectedHistoryAgrId && (
            <button
              onClick={() => setSelectedHistoryAgrId(null)}
              className="text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
            >
              Show All Agreements
            </button>
          )}
        </div>
        <div className="space-y-2.5 max-h-72 overflow-y-auto">
          {visibleHistory.map((h) => (
            <div key={h.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs flex items-start justify-between gap-4">
              <div>
                <p className="font-bold text-emerald-950">
                  {h.agreement_number} · {h.company_name}{' '}
                  <span className="ml-1.5 px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-900 text-[10px]">
                    {h.event_type}
                  </span>
                </p>
                <p className="text-slate-600 mt-0.5">{h.details}</p>
                <p className="text-[11px] text-slate-400 mt-0.5">Actor: {h.actor}</p>
              </div>
              <span className="font-mono text-[11px] text-slate-400 shrink-0 tabular-nums">
                {String(h.created_at).slice(0, 16)}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Create Agreement Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-emerald-200 max-w-xl w-full max-h-[92vh] overflow-y-auto p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-lg font-extrabold text-emerald-950 flex items-center gap-2">
                <FileSignature className="w-5 h-5 text-emerald-700" />
                <span>Generate Annual Partnership Agreement</span>
              </h3>
              <button onClick={() => setShowCreate(false)} className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateAgreement} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Partner Company</label>
                <select
                  value={companyId}
                  onChange={(e) => setCompanyId(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                >
                  {companies.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.category_focus})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">FY Year</label>
                  <input
                    type="number"
                    min={2024}
                    max={2035}
                    value={agreementYear}
                    onChange={(e) => setAgreementYear(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Annual Fee (₹)</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={annualFee}
                    onChange={(e) => setAnnualFee(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Commission (%)</label>
                  <input
                    type="number"
                    step="0.5"
                    min={0}
                    max={40}
                    required
                    value={commissionPercent}
                    onChange={(e) => setCommissionPercent(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Referral Fee (₹)</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={referralFee}
                    onChange={(e) => setReferralFee(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Effective From</label>
                  <input
                    type="date"
                    required
                    value={effectiveFrom}
                    onChange={(e) => setEffectiveFrom(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Effective To</label>
                  <input
                    type="date"
                    required
                    value={effectiveTo}
                    onChange={(e) => setEffectiveTo(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Terms & Compliance Summary</label>
                <textarea
                  rows={3}
                  value={termsSummary}
                  onChange={(e) => setTermsSummary(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 font-semibold cursor-pointer"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold cursor-pointer disabled:opacity-60"
                >
                  {creating ? t.common.saving : 'Create Agreement'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Digital Signing Modal */}
      {signingAgreement && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-emerald-200 max-w-lg w-full p-6 space-y-4">
            <div className="flex items-start justify-between pb-3 border-b border-slate-100">
              <div>
                <span className="text-[11px] font-mono text-emerald-700 font-bold">
                  {signingAgreement.agreement_number}
                </span>
                <h3 className="text-lg font-extrabold text-emerald-950">
                  {signerRole === 'admin' ? 'Administrator Digital Signature' : 'Company Representative Digital Signature'}
                </h3>
                <p className="text-xs text-slate-500">
                  {signingAgreement.company_name} · Fee ₹{Number(signingAgreement.annual_fee).toLocaleString('en-IN')} · Comm {signingAgreement.commission_percent}%
                </p>
              </div>
              <button onClick={() => setSigningAgreement(null)} className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitSignature} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Authorized Signer Full Name</label>
                <input
                  type="text"
                  required
                  value={signerName}
                  onChange={(e) => setSignerName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold"
                />
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSigMode('draw')}
                  className={`px-3 py-1.5 rounded-lg font-semibold cursor-pointer ${
                    sigMode === 'draw' ? 'bg-emerald-700 text-white' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  Draw Signature Pad
                </button>
                <button
                  type="button"
                  onClick={() => setSigMode('type')}
                  className={`px-3 py-1.5 rounded-lg font-semibold cursor-pointer ${
                    sigMode === 'type' ? 'bg-emerald-700 text-white' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  Typed E-Signature
                </button>
              </div>

              {sigMode === 'draw' ? (
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <span className="text-[11px] text-slate-500">Sign cleanly inside the box below:</span>
                    <button type="button" onClick={clearCanvas} className="text-[11px] font-bold text-rose-700 hover:underline cursor-pointer">
                      Clear Pad
                    </button>
                  </div>
                  <canvas
                    ref={canvasRef}
                    width={420}
                    height={130}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerLeave={handlePointerUp}
                    className="w-full h-32 border-2 border-dashed border-emerald-300 rounded-xl bg-white touch-none cursor-crosshair"
                  />
                </div>
              ) : (
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Typed E-Signature Seal</label>
                  <input
                    type="text"
                    required
                    value={typedSignature}
                    onChange={(e) => setTypedSignature(e.target.value)}
                    placeholder="Type full legal signature..."
                    className="w-full px-3.5 py-3 bg-slate-50 border border-slate-200 rounded-xl font-serif italic text-base text-emerald-950"
                  />
                </div>
              )}

              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => handleStatusChange(signingAgreement.id, 'Terminated')}
                  className="text-[11px] font-semibold text-rose-700 hover:underline cursor-pointer"
                >
                  Terminate Agreement
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSigningAgreement(null)}
                    className="px-4 py-2 rounded-xl border border-slate-200 font-semibold cursor-pointer"
                  >
                    {t.common.cancel}
                  </button>
                  <button
                    type="submit"
                    disabled={signing}
                    className="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold cursor-pointer disabled:opacity-60"
                  >
                    {signing ? t.common.saving : 'Execute Digital Signature'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
