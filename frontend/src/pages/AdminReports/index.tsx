import { PageWrapper } from '../../components/layout/PageWrapper';
import { Sidebar } from '../../components/layout/Sidebar';
import { Spinner } from '../../components/common/Spinner';
import { useAdminReports } from '../../hooks/useAdmin';
import { formatDateTime } from '../../utils/formatDate';
import { FileText, TrendingUp, AlertTriangle, CheckCircle } from 'lucide-react';

export default function AdminReportsPage() {
  const { data: report, isLoading } = useAdminReports();

  return (
    <div className="flex flex-1">
      <Sidebar />
      <PageWrapper>
        <div className="mb-10">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-violet-600">Analytics</p>
          <h1 className="text-3xl font-extrabold text-neutral-900 font-space tracking-tight">Reports</h1>
        </div>

        {isLoading && <Spinner size={32} />}

        {report && (
          <>
            <div className="mb-8 flex items-center gap-2 rounded-xl border border-neutral-200 bg-white px-5 py-3 text-sm text-neutral-500">
              <FileText size={16} />
              <span className="font-medium text-neutral-900">{report.title}</span>
              <span className="ml-2 text-xs text-neutral-400">Generated {formatDateTime(report.generatedAt)}</span>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-neutral-200 bg-white p-5">
                <div className="mb-3 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50"><TrendingUp size={20} className="text-violet-600" /></div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">Total Deliveries</span>
                </div>
                <div className="text-3xl font-extrabold text-neutral-900 font-space">{report.totalDeliveries}</div>
              </div>
              <div className="rounded-2xl border border-neutral-200 bg-white p-5">
                <div className="mb-3 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50"><CheckCircle size={20} className="text-emerald-600" /></div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">Delivered</span>
                </div>
                <div className="text-3xl font-extrabold text-emerald-600 font-space">{report.deliveredCount}</div>
              </div>
              <div className="rounded-2xl border border-neutral-200 bg-white p-5">
                <div className="mb-3 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50"><AlertTriangle size={20} className="text-amber-600" /></div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">Delayed</span>
                </div>
                <div className="text-3xl font-extrabold text-amber-600 font-space">{report.delayedCount}</div>
              </div>
              <div className="rounded-2xl border border-neutral-200 bg-white p-5">
                <div className="mb-3 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50"><TrendingUp size={20} className="text-violet-600" /></div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">Total Revenue</span>
                </div>
                <div className="text-3xl font-extrabold text-neutral-900 font-space">₹{report.totalRevenue.toFixed(2)}</div>
              </div>
            </div>
          </>
        )}
      </PageWrapper>
    </div>
  );
}