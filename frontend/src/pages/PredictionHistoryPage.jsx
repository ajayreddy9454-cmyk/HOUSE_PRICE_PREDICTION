import { useState } from 'react';
import { Trash2, RefreshCw, History, Loader2, AlertCircle } from 'lucide-react';
import { formatINR, formatLPA } from '../services/api';

export default function PredictionHistoryPage({
  history,
  loading,
  error,
  onRefresh,
  onDelete,
  onNavigate,
}) {
  const [deletingId, setDeletingId] = useState(null);
  const [deleteError, setDeleteError] = useState('');

  const handleDelete = async (id) => {
    setDeleteError('');
    setDeletingId(id);
    try {
      await onDelete(id);
    } catch (err) {
      setDeleteError(err.message || 'Failed to delete prediction record.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">Prediction History</h1>
          <p className="text-sm text-slate-400 mt-1">
            Persistent salary prediction records stored in SQLite.
          </p>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800/90 hover:bg-slate-700/90 border border-slate-700 text-slate-200 text-sm font-medium transition cursor-pointer disabled:opacity-60"
        >
          <RefreshCw className={`w-4 h-4 text-cyan-400 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {(error || deleteError) && (
        <div className="flex items-start gap-3 p-4 rounded-2xl bg-rose-500/10 border border-rose-500/40 text-rose-200 text-sm">
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <span>{error || deleteError}</span>
        </div>
      )}

      {loading && history.length === 0 ? (
        <div className="rounded-3xl bg-[#0e1629] border border-slate-800/90 p-10 text-center text-slate-400">
          Loading prediction history...
        </div>
      ) : history.length === 0 ? (
        <div className="rounded-3xl bg-[#0e1629] border border-slate-800/90 p-10 text-center space-y-4">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center">
            <History className="w-7 h-7 text-cyan-400" />
          </div>
          <h2 className="text-lg font-bold text-white">No Predictions Saved Yet</h2>
          <p className="text-sm text-slate-400">
            Make a salary prediction to see it logged here in SQLite.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('predict')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-600 text-white text-sm font-semibold cursor-pointer"
          >
            Predict Salary
          </button>
        </div>
      ) : (
        <div className="rounded-3xl bg-[#0e1629] border border-slate-800/90 overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#131d36] text-slate-300 text-xs uppercase tracking-wider">
                <tr>
                  <th className="px-5 py-4">ID</th>
                  <th className="px-5 py-4">Employee Details</th>
                  <th className="px-5 py-4">Skills</th>
                  <th className="px-5 py-4">Predicted Salary</th>
                  <th className="px-5 py-4">Model</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {history.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-800/35 transition">
                    <td className="px-5 py-4 font-mono text-xs text-slate-400">#{item.id}</td>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-white">{item.job_role}</p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {item.experience} yrs • {item.education} • {item.employment_type}
                      </p>
                    </td>
                    <td className="px-5 py-4 max-w-xs">
                      <div className="flex flex-wrap gap-1">
                        {(Array.isArray(item.skills)
                          ? item.skills
                          : String(item.skills || '')
                              .split(',')
                              .map((s) => s.trim())
                              .filter(Boolean)
                        ).map((skill) => (
                          <span
                            key={skill}
                            className="px-2 py-0.5 rounded-md bg-purple-500/15 border border-purple-500/30 text-purple-200 text-[11px]"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-bold text-teal-300">{formatINR(item.predicted_salary)}</p>
                      <p className="text-xs text-slate-400">{formatLPA(item.predicted_salary)}</p>
                    </td>
                    <td className="px-5 py-4 text-xs text-cyan-300 font-medium">
                      {item.model_name}
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-400 whitespace-nowrap">
                      {item.created_at ? new Date(item.created_at).toLocaleString() : '—'}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        disabled={deletingId === item.id}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs font-medium transition cursor-pointer disabled:opacity-50"
                        title="Delete prediction"
                      >
                        {deletingId === item.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="w-3.5 h-3.5" />
                        )}
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

