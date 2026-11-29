import {
  ArrowRight,
  BrainCircuit,
  Database,
  Layers,
  Sparkles,
  TrendingUp,
  CheckCircle2,
  BarChart2,
} from 'lucide-react';

export default function HomeDashboard({ modelInfo, historyCount, onNavigate }) {
  const bestMetrics = modelInfo?.metrics?.[modelInfo?.selected_model] || {};
  const datasetInfo = modelInfo?.dataset_info || {};

  const stats = [
    {
      label: 'Dataset Records',
      value: datasetInfo.total_records ? datasetInfo.total_records.toLocaleString() : '—',
      sub: datasetInfo.cleaned_records ? `${datasetInfo.cleaned_records} cleaned` : 'Loaded from CSV',
      color: 'from-purple-500/20 to-purple-500/5 border-purple-500/30 text-purple-300',
      icon: Database,
    },
    {
      label: 'Best Model R² Score',
      value:
        bestMetrics.r2 !== undefined ? `${(bestMetrics.r2 * 100).toFixed(2)}%` : '—',
      sub: modelInfo?.selected_model || 'Selecting best model',
      color: 'from-cyan-500/20 to-cyan-500/5 border-cyan-500/30 text-cyan-300',
      icon: TrendingUp,
    },
    {
      label: 'Trained Algorithms',
      value: modelInfo?.available_algorithms?.length || 3,
      sub: 'Linear, RF, Gradient Boost',
      color: 'from-teal-500/20 to-teal-500/5 border-teal-500/30 text-teal-300',
      icon: BrainCircuit,
    },
    {
      label: 'Saved Predictions',
      value: historyCount ?? '—',
      sub: 'Persisted in SQLite',
      color: 'from-orange-500/20 to-orange-500/5 border-orange-500/30 text-orange-300',
      icon: Layers,
    },
  ];

  const workflowSteps = [
    {
      step: '01',
      title: 'Employee Profile Input',
      desc: 'Collect experience, job role, education, technical skills, employment type, and previous salary.',
      accent: 'border-purple-500/40 text-purple-400',
    },
    {
      step: '02',
      title: 'Preprocessing Pipeline',
      desc: 'Impute missing values, encode categoricals with OneHotEncoder, and scale numerical features.',
      accent: 'border-cyan-500/40 text-cyan-400',
    },
    {
      step: '03',
      title: 'ML Regression Inference',
      desc: 'Run the serialized Scikit-learn model pipeline to compute accurate annual salary predictions.',
      accent: 'border-teal-500/40 text-teal-400',
    },
    {
      step: '04',
      title: 'INR / LPA & SQLite Logging',
      desc: 'Format results in INR & LPA and persist every prediction in SQLite for audit and history.',
      accent: 'border-orange-500/40 text-orange-400',
    },
  ];

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#121c36] via-[#0f172a] to-[#131b33] border border-slate-800/90 p-6 sm:p-10 shadow-2xl">
        <div className="absolute -top-24 -right-24 w-72 h-72 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-purple-500/15 border border-purple-500/30 text-purple-300 text-xs font-semibold tracking-wide">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            FULL-STACK AI/ML SALARY INTELLIGENCE
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white">
            Employee Salary{' '}
            <span className="bg-gradient-to-r from-cyan-400 via-teal-300 to-purple-400 bg-clip-text text-transparent">
              Prediction
            </span>
          </h1>

          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            An end-to-end machine learning platform powered by Scikit-learn, FastAPI, SQLite, and
            React. Enter employee attributes to estimate annual compensation in INR and LPA using
            trained regression models with real-time evaluation metrics and persistent history.
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('predict')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-white font-semibold text-sm shadow-lg shadow-purple-500/25 transition cursor-pointer"
            >
              Predict Salary
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('performance')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 text-slate-200 font-semibold text-sm transition cursor-pointer"
            >
              <BarChart2 className="w-4 h-4 text-orange-400" />
              Model Performance
            </button>
          </div>
        </div>
      </section>

      {/* Project Statistics */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className={`rounded-2xl bg-gradient-to-br ${stat.color} border p-5 backdrop-blur-sm`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-slate-300 uppercase tracking-wider">
                  {stat.label}
                </span>
                <Icon className="w-5 h-5 opacity-90" />
              </div>
              <p className="text-2xl sm:text-3xl font-bold text-white">{stat.value}</p>
              <p className="text-xs text-slate-400 mt-1 truncate">{stat.sub}</p>
            </div>
          );
        })}
      </section>

      {/* Prediction Workflow */}
      <section className="rounded-3xl bg-[#0e1629] border border-slate-800/90 p-6 sm:p-8">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-white">Prediction Workflow</h2>
          <p className="text-sm text-slate-400 mt-1">
            How employee attributes flow from the React UI through FastAPI and Scikit-learn to SQLite.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {workflowSteps.map((item) => (
            <div
              key={item.step}
              className="rounded-2xl bg-[#131d36] border border-slate-800/90 p-5 hover:border-slate-700 transition"
            >
              <span
                className={`inline-block text-xs font-bold px-2.5 py-1 rounded-lg border mb-3 bg-[#0c1324] ${item.accent}`}
              >
                STEP {item.step}
              </span>
              <h3 className="text-base font-semibold text-white mb-2">{item.title}</h3>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How the ML Model Works */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-3xl bg-[#0e1629] border border-slate-800/90 p-6 sm:p-8">
          <h2 className="text-xl font-bold text-white mb-3">How the ML Model Works</h2>
          <p className="text-sm text-slate-300 leading-relaxed mb-5">
            Three regression algorithms are trained on the cleaned salary dataset using a unified
            Scikit-learn <code className="text-cyan-300">ColumnTransformer</code> pipeline. Categorical
            features are encoded with <code className="text-purple-300">OneHotEncoder</code>, missing
            values are imputed, and numerical columns are standardized before training.
          </p>
          <ul className="space-y-3 text-sm text-slate-300">
            {[
              'Linear Regression — interpretable baseline linear relationship',
              'Random Forest Regressor — ensemble of decision trees capturing non-linear patterns',
              'Gradient Boosting Regressor — sequential boosting minimizing residual error',
            ].map((text) => (
              <li key={text} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                <span>{text}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-3xl bg-[#0e1629] border border-slate-800/90 p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <h2 className="text-xl font-bold text-white mb-3">Active Model Summary</h2>
            <p className="text-sm text-slate-400 mb-5">
              Automatically selected based on highest validation R² Score and lowest RMSE.
            </p>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#131d36] border border-slate-800">
                <span className="text-sm text-slate-400">Selected Algorithm</span>
                <span className="text-sm font-semibold text-cyan-300">
                  {modelInfo?.selected_model || 'Not loaded'}
                </span>
              </div>
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#131d36] border border-slate-800">
                <span className="text-sm text-slate-400">Validation MAE</span>
                <span className="text-sm font-semibold text-purple-300">
                  {bestMetrics.mae !== undefined
                    ? `₹${Math.round(bestMetrics.mae).toLocaleString('en-IN')}`
                    : '—'}
                </span>
              </div>
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#131d36] border border-slate-800">
                <span className="text-sm text-slate-400">Validation RMSE</span>
                <span className="text-sm font-semibold text-orange-300">
                  {bestMetrics.rmse !== undefined
                    ? `₹${Math.round(bestMetrics.rmse).toLocaleString('en-IN')}`
                    : '—'}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('predict')}
            className="mt-6 w-full py-3 rounded-xl bg-teal-500/15 hover:bg-teal-500/25 border border-teal-500/40 text-teal-300 font-semibold text-sm transition cursor-pointer"
          >
            Start a New Salary Prediction
          </button>
        </div>
      </section>
    </div>
  );
}

