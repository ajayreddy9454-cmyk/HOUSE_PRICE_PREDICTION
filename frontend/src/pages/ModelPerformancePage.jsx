import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  ScatterChart,
  Scatter,
} from 'recharts';
import { Award, AlertTriangle, RefreshCw } from 'lucide-react';
import { formatINR } from '../services/api';

export default function ModelPerformancePage({ modelInfo, loading, error, onRefresh }) {
  if (loading) {
    return (
      <div className="rounded-3xl bg-[#0e1629] border border-slate-800/90 p-10 text-center text-slate-400">
        Loading model evaluation metrics...
      </div>
    );
  }

  if (error || !modelInfo) {
    return (
      <div className="rounded-3xl bg-[#0e1629] border border-rose-500/40 p-8 text-center space-y-4">
        <AlertTriangle className="w-10 h-10 text-rose-400 mx-auto" />
        <h2 className="text-lg font-bold text-white">Unable to Load Model Metrics</h2>
        <p className="text-sm text-slate-400">{error || 'Backend model info unavailable.'}</p>
        <button
          type="button"
          onClick={onRefresh}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-sm font-medium cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          Retry
        </button>
      </div>
    );
  }

  const metricsMap = modelInfo.metrics || {};
  const selectedName = modelInfo.selected_model;
  const best = metricsMap[selectedName] || {};

  const comparisonData = Object.entries(metricsMap).map(([name, m]) => ({
    name: name.replace(' Regressor', ''),
    fullName: name,
    r2_pct: Number(((m.r2 || 0) * 100).toFixed(2)),
    mae_lpa: Number(((m.mae || 0) / 100000).toFixed(2)),
    rmse_lpa: Number(((m.rmse || 0) / 100000).toFixed(2)),
  }));

  const actualVsPredicted = (modelInfo.actual_vs_predicted || []).map((pt, idx) => ({
    index: idx + 1,
    actual_lpa: Number((pt.actual / 100000).toFixed(2)),
    predicted_lpa: Number((pt.predicted / 100000).toFixed(2)),
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">
            Model Performance Dashboard
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Real evaluation metrics computed on the held-out test split.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-500/15 border border-purple-500/35 text-purple-200 text-xs sm:text-sm font-semibold">
          <Award className="w-4 h-4 text-orange-400" />
          Best Model: {selectedName}
        </div>
      </div>

      {/* Best Model KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-[#0e1629] border border-cyan-500/30 p-5">
          <p className="text-xs uppercase tracking-wider text-slate-400">R² Score</p>
          <p className="text-3xl font-bold text-cyan-300 mt-2">
            {best.r2 !== undefined ? best.r2.toFixed(4) : '—'}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {best.r2 !== undefined ? `${(best.r2 * 100).toFixed(2)}% variance explained` : ''}
          </p>
        </div>

        <div className="rounded-2xl bg-[#0e1629] border border-purple-500/30 p-5">
          <p className="text-xs uppercase tracking-wider text-slate-400">MAE</p>
          <p className="text-3xl font-bold text-purple-300 mt-2">
            {best.mae !== undefined ? formatINR(best.mae) : '—'}
          </p>
          <p className="text-xs text-slate-500 mt-1">Mean Absolute Error</p>
        </div>

        <div className="rounded-2xl bg-[#0e1629] border border-orange-500/30 p-5">
          <p className="text-xs uppercase tracking-wider text-slate-400">RMSE</p>
          <p className="text-3xl font-bold text-orange-300 mt-2">
            {best.rmse !== undefined ? formatINR(best.rmse) : '—'}
          </p>
          <p className="text-xs text-slate-500 mt-1">Root Mean Squared Error</p>
        </div>

        <div className="rounded-2xl bg-[#0e1629] border border-teal-500/30 p-5">
          <p className="text-xs uppercase tracking-wider text-slate-400">MSE</p>
          <p className="text-2xl font-bold text-teal-300 mt-2">
            {best.mse !== undefined ? Number(best.mse).toExponential(2) : '—'}
          </p>
          <p className="text-xs text-slate-500 mt-1">Mean Squared Error</p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* R2 & Error Comparison Chart */}
        <div className="rounded-3xl bg-[#0e1629] border border-slate-800/90 p-6">
          <h2 className="text-base font-bold text-white mb-1">Model Comparison (Error in LPA)</h2>
          <p className="text-xs text-slate-400 mb-5">
            Lower MAE and RMSE indicate higher prediction accuracy.
          </p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} unit=" LPA" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    color: '#fff',
                  }}
                />
                <Legend />
                <Bar dataKey="mae_lpa" name="MAE (LPA)" fill="#a855f7" radius={[6, 6, 0, 0]} />
                <Bar dataKey="rmse_lpa" name="RMSE (LPA)" fill="#fb923c" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* R2 Comparison Chart */}
        <div className="rounded-3xl bg-[#0e1629] border border-slate-800/90 p-6">
          <h2 className="text-base font-bold text-white mb-1">R² Score Comparison (%)</h2>
          <p className="text-xs text-slate-400 mb-5">
            Higher R² indicates stronger goodness of fit on validation data.
          </p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} domain={[0, 100]} unit="%" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    color: '#fff',
                  }}
                />
                <Bar dataKey="r2_pct" name="R² Score (%)" fill="#22d3ee" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Actual vs Predicted Scatter Plot */}
      <div className="rounded-3xl bg-[#0e1629] border border-slate-800/90 p-6">
        <h2 className="text-base font-bold text-white mb-1">
          Actual vs Predicted Salary ({selectedName})
        </h2>
        <p className="text-xs text-slate-400 mb-5">
          Test-set samples plotted in LPA (Lakhs Per Annum). Points closer to a 45° diagonal show
          higher accuracy.
        </p>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis
                type="number"
                dataKey="actual_lpa"
                name="Actual"
                unit=" LPA"
                stroke="#94a3b8"
                fontSize={12}
              />
              <YAxis
                type="number"
                dataKey="predicted_lpa"
                name="Predicted"
                unit=" LPA"
                stroke="#94a3b8"
                fontSize={12}
              />
              <Tooltip
                cursor={{ strokeDasharray: '3 3' }}
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderColor: '#334155',
                  borderRadius: '12px',
                  color: '#fff',
                }}
              />
              <Scatter name="Test Samples" data={actualVsPredicted} fill="#2dd4bf" />
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Detailed Metrics Table */}
      <div className="rounded-3xl bg-[#0e1629] border border-slate-800/90 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-800">
          <h2 className="text-base font-bold text-white">All Models Comparison Table</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#131d36] text-slate-300 text-xs uppercase">
              <tr>
                <th className="px-6 py-3.5">Algorithm</th>
                <th className="px-6 py-3.5">MAE</th>
                <th className="px-6 py-3.5">MSE</th>
                <th className="px-6 py-3.5">RMSE</th>
                <th className="px-6 py-3.5">R² Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {Object.entries(metricsMap).map(([name, m]) => (
                <tr
                  key={name}
                  className={name === selectedName ? 'bg-purple-500/10' : 'hover:bg-slate-800/40'}
                >
                  <td className="px-6 py-4 font-semibold text-white">
                    {name}{' '}
                    {name === selectedName && (
                      <span className="ml-2 text-[11px] px-2 py-0.5 rounded-full bg-teal-500/20 text-teal-300 border border-teal-500/30">
                        Selected
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-slate-300">{formatINR(m.mae)}</td>
                  <td className="px-6 py-4 text-slate-300">{Number(m.mse).toExponential(2)}</td>
                  <td className="px-6 py-4 text-slate-300">{formatINR(m.rmse)}</td>
                  <td className="px-6 py-4 font-semibold text-cyan-300">{m.r2?.toFixed(4)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

