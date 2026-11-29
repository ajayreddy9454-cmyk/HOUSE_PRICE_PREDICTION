import {
  CheckCircle2,
  RotateCcw,
  History,
  IndianRupee,
  Cpu,
  Briefcase,
  GraduationCap,
  Clock,
  Sparkles,
} from 'lucide-react';
import { formatINR, formatLPA } from '../services/api';

export default function PredictionResultsPage({ result, onNavigate }) {
  if (!result) {
    return (
      <div className="max-w-2xl mx-auto rounded-3xl bg-[#0e1629] border border-slate-800/90 p-10 text-center space-y-4">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center">
          <Sparkles className="w-7 h-7 text-purple-400" />
        </div>
        <h2 className="text-xl font-bold text-white">No Prediction Generated Yet</h2>
        <p className="text-sm text-slate-400">
          Fill out the Employee Details form to generate a machine learning salary prediction.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('predict')}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-600 text-white font-semibold text-sm cursor-pointer"
        >
          Go to Employee Details
        </button>
      </div>
    );
  }

  const input = result.input_summary || {};
  const skillsList = Array.isArray(input.skills)
    ? input.skills
    : typeof input.skills === 'string'
    ? input.skills.split(',').map((s) => s.trim())
    : [];

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">Prediction Results</h1>
          <p className="text-sm text-slate-400 mt-1">
            Real-time regression output computed by the trained Scikit-learn pipeline.
          </p>
        </div>

        <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-500/15 border border-teal-500/40 text-teal-300 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4" />
          {result.status || 'Completed & Saved'}
        </span>
      </div>

      {/* Primary Salary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="md:col-span-2 rounded-3xl bg-gradient-to-br from-purple-600/20 via-[#111b33] to-cyan-600/15 border border-purple-500/35 p-6 sm:p-8 shadow-xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-cyan-300 mb-2">
            Predicted Annual Salary
          </p>
          <div className="flex flex-wrap items-baseline gap-4">
            <p className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight">
              {formatINR(result.predicted_salary_inr)}
            </p>
            <span className="px-3 py-1 rounded-xl bg-teal-500/20 border border-teal-400/40 text-teal-300 text-sm font-bold">
              {formatLPA(result.predicted_salary_inr)}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-4">
            Prediction ID: <span className="text-slate-200 font-mono">#{result.id}</span> •
            Logged at{' '}
            <span className="text-slate-200">
              {result.created_at ? new Date(result.created_at).toLocaleString() : 'Just now'}
            </span>
          </p>
        </div>

        <div className="rounded-3xl bg-[#0e1629] border border-slate-800/90 p-6 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-orange-400 mb-2">
              <Cpu className="w-4 h-4" />
              Selected ML Algorithm
            </div>
            <p className="text-lg font-bold text-white">{result.model_name}</p>
            <p className="text-xs text-slate-400 mt-1">
              Preprocessed with OneHotEncoder & StandardScaler
            </p>
          </div>
          <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
            <span className="text-slate-400">Monthly Estimate</span>
            <span className="text-cyan-300 font-semibold">
              {formatINR(result.predicted_salary_inr / 12)} / mo
            </span>
          </div>
        </div>
      </div>

      {/* Employee Input Summary */}
      <div className="rounded-3xl bg-[#0e1629] border border-slate-800/90 p-6 sm:p-8">
        <h2 className="text-lg font-bold text-white mb-5">Employee Input Summary</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-[#131d36] border border-slate-800">
            <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
              <Clock className="w-3.5 h-3.5 text-cyan-400" />
              Experience
            </div>
            <p className="text-base font-semibold text-white">{input.experience} Years</p>
          </div>

          <div className="p-4 rounded-2xl bg-[#131d36] border border-slate-800">
            <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
              <Briefcase className="w-3.5 h-3.5 text-purple-400" />
              Job Role
            </div>
            <p className="text-base font-semibold text-white">{input.job_role}</p>
          </div>

          <div className="p-4 rounded-2xl bg-[#131d36] border border-slate-800">
            <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
              <GraduationCap className="w-3.5 h-3.5 text-teal-400" />
              Education
            </div>
            <p className="text-base font-semibold text-white">{input.education}</p>
          </div>

          <div className="p-4 rounded-2xl bg-[#131d36] border border-slate-800">
            <div className="text-xs text-slate-400 mb-1">Employment Type</div>
            <p className="text-base font-semibold text-white">{input.employment_type || 'Full-time'}</p>
          </div>

          <div className="p-4 rounded-2xl bg-[#131d36] border border-slate-800">
            <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
              <IndianRupee className="w-3.5 h-3.5 text-orange-400" />
              Previous Salary
            </div>
            <p className="text-base font-semibold text-white">
              {input.previous_salary ? formatINR(input.previous_salary) : 'Not provided'}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#131d36] border border-slate-800">
            <div className="text-xs text-slate-400 mb-2">Technical Skills</div>
            <div className="flex flex-wrap gap-1.5">
              {skillsList.map((skill) => (
                <span
                  key={skill}
                  className="px-2.5 py-0.5 rounded-lg bg-purple-500/15 border border-purple-500/30 text-purple-200 text-xs font-medium"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-3 justify-end">
        <button
          type="button"
          onClick={() => onNavigate('history')}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-800/90 hover:bg-slate-700/90 border border-slate-700 text-slate-200 font-semibold text-sm transition cursor-pointer"
        >
          <History className="w-4 h-4 text-cyan-400" />
          View Prediction History
        </button>

        <button
          type="button"
          onClick={() => onNavigate('predict')}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-white font-semibold text-sm shadow-lg shadow-purple-500/20 transition cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          Make Another Prediction
        </button>
      </div>
    </div>
  );
}

