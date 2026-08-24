import React, { useState, useEffect } from 'react';
import {
  CreditCard,
  Search,
  Filter,
  DollarSign,
  CheckCircle2,
  XCircle,
  Download,
  Eye,
  FileText,
  Clock,
  Building2,
  Users,
  Shield,
  X,
  AlertTriangle,
} from 'lucide-react';
import { PaymentRecord } from '../../types';
import { getAdminPayments, verifyPaymentRecord, rejectPaymentRecord } from '../../services/adminService';

export const AdminPaymentsManagement: React.FC = () => {
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedMethod, setSelectedMethod] = useState<string>('all');
  const [inspectPayment, setInspectPayment] = useState<PaymentRecord | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    getAdminPayments().then(setPayments);
  }, []);

  const handleVerify = async (paymentId: string) => {
    const updated = await verifyPaymentRecord(paymentId);
    setPayments(updated);
    if (inspectPayment && inspectPayment.id === paymentId) {
      setInspectPayment({ ...inspectPayment, status: 'Verified' });
    }
    setToastMessage('Payment successfully marked as verified and settled.');
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleReject = async (paymentId: string) => {
    const reason = prompt('Please provide reason for rejection:', 'Invalid bank reference / slip unreadable');
    if (!reason) return;
    const updated = await rejectPaymentRecord(paymentId, reason);
    setPayments(updated);
    if (inspectPayment && inspectPayment.id === paymentId) {
      setInspectPayment({ ...inspectPayment, status: 'Failed' });
    }
    setToastMessage('Payment rejected.');
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Aggregations
  const totalVerifiedBWP = payments
    .filter((p) => p.status === 'Verified')
    .reduce((sum, p) => sum + (p.amountBWP || 0), 0);

  const pendingVerificationBWP = payments
    .filter((p) => p.status === 'Pending Verification')
    .reduce((sum, p) => sum + (p.amountBWP || 0), 0);

  const filteredPayments = payments.filter((p) => {
    const pType = p.type || p.paymentType || '';
    const pRef = p.transactionRef || p.reference || '';
    const matchesSearch =
      p.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.entityName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pRef.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesType = selectedType === 'all' || pType === selectedType;
    const matchesStatus = selectedStatus === 'all' || p.status === selectedStatus;
    const matchesMethod = selectedMethod === 'all' || p.paymentMethod === selectedMethod;

    return matchesSearch && matchesType && matchesStatus && matchesMethod;
  });

  const exportCSV = () => {
    const headers = ['Invoice #', 'Date', 'Entity Name', 'Type', 'Method', 'Amount BWP', 'Status', 'Reference'];
    const rows = filteredPayments.map((p) => [
      p.invoiceNumber,
      p.submittedAt || p.createdAt || '',
      `"${p.entityName}"`,
      p.type || p.paymentType || '',
      p.paymentMethod,
      p.amountBWP,
      p.status,
      `"${p.transactionRef || p.reference || ''}"`,
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `tourbots_financial_ledger_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
              <CreditCard className="w-3.5 h-3.5" />
              Module 07
            </span>
            <span className="text-xs text-stone-500 font-semibold">• Botswana Banking & Settlement</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 mt-1">
            Financial Ledger & Payments Management
          </h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Audit subscription deposits, booking escrow, FNB EFT transfers, Orange Money, Smega, and commission payouts.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={exportCSV}
            className="py-2.5 px-4 bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5" /> Export Financial Ledger
          </button>
        </div>
      </div>

      {toastMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-semibold flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          {toastMessage}
        </div>
      )}

      {/* Financial KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-xs">
          <p className="text-xs font-semibold text-stone-500">Verified Platform Volume</p>
          <p className="text-2xl sm:text-3xl font-black text-emerald-700 mt-1">
            P{totalVerifiedBWP.toLocaleString()}
          </p>
          <p className="text-[11px] text-stone-400 mt-1">Reconciled bank & mobile transactions</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-xs">
          <p className="text-xs font-semibold text-stone-500">Pending Verification</p>
          <p className="text-2xl sm:text-3xl font-black text-amber-700 mt-1">
            P{pendingVerificationBWP.toLocaleString()}
          </p>
          <p className="text-[11px] text-stone-400 mt-1">
            {payments.filter((p) => p.status === 'Pending Verification').length} receipts awaiting sign-off
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-xs">
          <p className="text-xs font-semibold text-stone-500">Avg Transaction Value</p>
          <p className="text-2xl sm:text-3xl font-black text-stone-900 mt-1">
            P{payments.length > 0 ? Math.round(totalVerifiedBWP / payments.length).toLocaleString() : '1,250'}
          </p>
          <p className="text-[11px] text-stone-400 mt-1">Cross-concession booking index</p>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white rounded-2xl p-4 border border-stone-200 shadow-xs flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by invoice number, entity name, or reference..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-700 font-medium focus:outline-none"
          >
            <option value="all">All Payment Types</option>
            <option value="Subscription">Subscription</option>
            <option value="BookingDeposit">Booking Deposit</option>
            <option value="CommissionFee">Commission Fee</option>
            <option value="GuidePayout">Guide Payout</option>
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-700 font-medium focus:outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="Verified">Verified</option>
            <option value="Pending Verification">Pending Verification</option>
            <option value="Failed">Failed</option>
            <option value="Refunded">Refunded</option>
          </select>

          <select
            value={selectedMethod}
            onChange={(e) => setSelectedMethod(e.target.value)}
            className="px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-700 font-medium focus:outline-none"
          >
            <option value="all">All Gateways</option>
            <option value="FNB EFT">FNB EFT</option>
            <option value="Orange Money">Orange Money</option>
            <option value="BTC Smega">BTC Smega</option>
            <option value="Credit Card">Credit Card</option>
            <option value="MyZaka">MyZaka</option>
          </select>
        </div>
      </div>

      {/* Payments Table */}
      <div className="bg-white rounded-3xl border border-stone-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-stone-700">
            <thead className="bg-stone-50 text-stone-500 font-bold border-b border-stone-200 uppercase text-[10px] tracking-wider">
              <tr>
                <th className="py-3 px-4">Invoice # & Date</th>
                <th className="py-3 px-4">Entity / Payer</th>
                <th className="py-3 px-4">Payment Type</th>
                <th className="py-3 px-4">Gateway & Ref</th>
                <th className="py-3 px-4">Amount (BWP)</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filteredPayments.map((p) => (
                <tr key={p.id} className="hover:bg-stone-50/80 transition-colors">
                  <td className="py-3.5 px-4">
                    <p className="font-bold text-stone-900 font-mono text-xs">{p.invoiceNumber}</p>
                    <p className="text-[11px] text-stone-400">{new Date(p.submittedAt || p.createdAt || Date.now()).toLocaleDateString()}</p>
                  </td>

                  <td className="py-3.5 px-4">
                    <p className="font-bold text-stone-900">{p.entityName}</p>
                    <p className="text-[11px] text-stone-500 capitalize">{p.entityType}</p>
                  </td>

                  <td className="py-3.5 px-4 font-semibold text-stone-800">
                    {p.type || p.paymentType}
                  </td>

                  <td className="py-3.5 px-4">
                    <span className="font-bold text-stone-800">{p.paymentMethod}</span>
                    <p className="text-[10px] text-stone-400 font-mono">{p.transactionRef || p.reference || 'N/A'}</p>
                  </td>

                  <td className="py-3.5 px-4 font-black text-emerald-700 text-sm">
                    P{p.amountBWP.toLocaleString()}
                  </td>

                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                        p.status === 'Verified'
                          ? 'bg-emerald-100 text-emerald-800'
                          : p.status === 'Pending Verification'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {p.status}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => setInspectPayment(p)}
                        className="p-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700"
                        title="View Invoice & Proof"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      {p.status === 'Pending Verification' && (
                        <>
                          <button
                            onClick={() => handleVerify(p.id)}
                            className="p-1.5 rounded-lg bg-emerald-100 hover:bg-emerald-200 text-emerald-800"
                            title="Verify Receipt"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleReject(p.id)}
                            className="p-1.5 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-800"
                            title="Reject Slip"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Inspect Payment Modal */}
      {inspectPayment && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 border border-stone-200 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-emerald-600" />
                <h3 className="font-bold text-stone-900 text-lg">Payment Voucher {inspectPayment.invoiceNumber}</h3>
              </div>
              <button
                onClick={() => setInspectPayment(null)}
                className="p-1.5 rounded-xl text-stone-400 hover:text-stone-700 hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs text-stone-700">
              <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200 space-y-2">
                <div className="flex justify-between">
                  <span className="text-stone-500">Payer Entity:</span>
                  <span className="font-bold text-stone-900">{inspectPayment.entityName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Classification:</span>
                  <span className="font-semibold text-stone-800">{inspectPayment.type || inspectPayment.paymentType}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Gateway / Bank:</span>
                  <span className="font-bold text-stone-900">{inspectPayment.paymentMethod}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Bank Reference:</span>
                  <span className="font-mono text-stone-800">{inspectPayment.transactionRef || inspectPayment.reference || 'N/A'}</span>
                </div>
                <div className="flex justify-between border-t border-stone-200 pt-2">
                  <span className="text-stone-800 font-bold">Total Amount:</span>
                  <span className="font-black text-emerald-700 text-base">P{inspectPayment.amountBWP.toLocaleString()}</span>
                </div>
              </div>

              {inspectPayment.notes && (
                <div className="p-3 bg-stone-100 rounded-xl text-stone-600">
                  <p className="font-bold text-stone-800">Internal Audit Notes:</p>
                  <p className="mt-0.5">{inspectPayment.notes}</p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-stone-100">
              {inspectPayment.status === 'Pending Verification' && (
                <button
                  onClick={() => handleVerify(inspectPayment.id)}
                  className="py-2 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-xs"
                >
                  Verify Payment
                </button>
              )}
              <button
                onClick={() => setInspectPayment(null)}
                className="py-2 px-4 bg-stone-900 text-white font-bold text-xs rounded-xl"
              >
                Close Voucher
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
