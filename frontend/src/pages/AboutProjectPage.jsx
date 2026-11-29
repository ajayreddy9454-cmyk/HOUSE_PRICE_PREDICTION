import { BookOpen, Cpu, Database, GitBranch, Layers, Code2 } from 'lucide-react';

export default function AboutProjectPage({ modelInfo }) {
  const datasetInfo = modelInfo?.dataset_info || {};

  const techStack = [
    { name: 'React.js + Vite', role: 'Fast component-driven SPA frontend', color: 'text-cyan-300' },
    { name: 'Tailwind CSS', role: 'Dark navy responsive dashboard styling', color: 'text-purple-300' },
    { name: 'Recharts', role: 'Interactive model & salary visualizations', color: 'text-teal-300' },
    { name: 'FastAPI (Python)', role: 'Typed REST API with Pydantic validation', color: 'text-orange-300' },
    { name: 'Scikit-learn & Pandas', role: 'Preprocessing pipeline & regression models', color: 'text-cyan-300' },
    { name: 'SQLite & SQLAlchemy', role: 'Persistent prediction history database', color: 'text-purple-300' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white">About Project</h1>
        <p className="text-sm text-slate-400 mt-1">
          Architecture, machine learning methodology, dataset details, and tech stack.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-3xl bg-[#0e1629] border border-slate-800/90 p-6 space-y-3">
          <div className="flex items-center gap-2 text-cyan-400 font-semibold text-sm">
            <BookOpen className="w-4 h-4" />
            What Salary Prediction Means
          </div>
          <p className="text-sm text-slate-300 leading-relaxed">
            Employee salary prediction uses historical compensation data to estimate an
            individual&apos;s annual pay based on measurable attributes such as years of
            experience, job role, education qualification, technical skills, employment type, and
            prior compensation. It helps HR teams benchmark offers and candidates understand market
            value.
          </p>
        </div>

        <div className="rounded-3xl bg-[#0e1629] border border-slate-800/90 p-6 space-y-3">
          <div className="flex items-center gap-2 text-purple-400 font-semibold text-sm">
            <GitBranch className="w-4 h-4" />
            Why Regression Is Used
          </div>
          <p className="text-sm text-slate-300 leading-relaxed">
            Annual salary is a continuous numerical variable rather than a discrete category.
            Supervised regression models learn relationships between mixed numerical/categorical
            inputs and continuous salary targets, allowing accurate point estimates evaluated via
            MAE, MSE, RMSE, and R².
          </p>
        </div>
      </div>

      {/* Dataset & Algorithms */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-3xl bg-[#0e1629] border border-slate-800/90 p-6 space-y-4">
          <div className="flex items-center gap-2 text-teal-400 font-semibold text-sm">
            <Database className="w-4 h-4" />
            Dataset Information
          </div>
          <div className="space-y-2.5 text-sm text-slate-300">
            <p>
              <span className="text-slate-400">Source:</span>{' '}
              {datasetInfo.source || 'Structured Employee Salary Dataset (CSV)'}
            </p>
            <p>
              <span className="text-slate-400">Records:</span>{' '}
              {datasetInfo.cleaned_records
                ? `${datasetInfo.cleaned_records} cleaned rows (from ${datasetInfo.total_records} raw)`
                : 'Cleaned & deduplicated salary records'}
            </p>
            <p>
              <span className="text-slate-400">Features:</span> Experience, Job Role, Education,
              Technical Skills, Employment Type, Previous Salary
            </p>
            {datasetInfo.is_synthetic && (
              <p className="text-xs text-orange-300 bg-orange-500/10 border border-orange-500/30 rounded-xl p-3">
                Note: This dataset is clearly labelled synthetic development data generated for
                reproducible end-to-end ML training and testing. Metrics reflect performance on this
                dataset rather than external real-world payroll surveys.
              </p>
            )}
          </div>
        </div>

        <div className="rounded-3xl bg-[#0e1629] border border-slate-800/90 p-6 space-y-4">
          <div className="flex items-center gap-2 text-orange-400 font-semibold text-sm">
            <Cpu className="w-4 h-4" />
            Algorithms & ML Workflow
          </div>
          <ul className="space-y-2.5 text-sm text-slate-300">
            <li>
              <strong className="text-white">1. Linear Regression:</strong> Baseline linear model
              with standardized numeric features.
            </li>
            <li>
              <strong className="text-white">2. Random Forest Regressor:</strong> Bagged ensemble of
              decision trees handling non-linear feature interactions.
            </li>
            <li>
              <strong className="text-white">3. Gradient Boosting Regressor:</strong> Sequential
              tree boosting optimizing squared error loss.
            </li>
          </ul>
          <p className="text-xs text-slate-400 pt-1">
            All three models share an identical Scikit-learn{' '}
            <code className="text-cyan-300">Pipeline</code> +{' '}
            <code className="text-purple-300">ColumnTransformer</code> (median/mode imputation,
            OneHotEncoder, StandardScaler) serialized via Joblib.
          </p>
        </div>
      </div>

      {/* Technologies Used */}
      <div className="rounded-3xl bg-[#0e1629] border border-slate-800/90 p-6">
        <div className="flex items-center gap-2 text-cyan-400 font-semibold text-sm mb-4">
          <Code2 className="w-4 h-4" />
          Technologies Used
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {techStack.map((tech) => (
            <div
              key={tech.name}
              className="p-4 rounded-2xl bg-[#131d36] border border-slate-800 flex items-start gap-3"
            >
              <Layers className={`w-5 h-5 shrink-0 mt-0.5 ${tech.color}`} />
              <div>
                <p className="text-sm font-semibold text-white">{tech.name}</p>
                <p className="text-xs text-slate-400 mt-0.5">{tech.role}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

