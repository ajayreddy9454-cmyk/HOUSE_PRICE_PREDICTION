import { useState } from 'react';
import { Loader2, Sparkles, AlertCircle, Check } from 'lucide-react';
import { api } from '../services/api';

const JOB_ROLES = [
  'Software Engineer',
  'Data Scientist',
  'Machine Learning Engineer',
  'Frontend Developer',
  'Backend Developer',
  'DevOps Engineer',
  'Product Manager',
  'Data Analyst',
  'Cloud Architect',
  'QA Engineer',
];

const EDUCATION_LEVELS = ["High School", "Bachelor's", "Master's", "PhD"];

const EMPLOYMENT_TYPES = ['Full-time', 'Part-time', 'Contract', 'Remote'];

const AVAILABLE_SKILLS = [
  'Python',
  'SQL',
  'Machine Learning',
  'React',
  'AWS',
  'Docker',
  'Java',
  'Data Analysis',
  'TensorFlow',
  'Kubernetes',
  'FastAPI',
  'TypeScript',
];

export default function EmployeeDetailsPage({ modelInfo, onPredictionComplete }) {
  const [formData, setFormData] = useState({
    experience: '3',
    job_role: 'Software Engineer',
    education: "Bachelor's",
    skills: ['Python', 'SQL'],
    employment_type: 'Full-time',
    previous_salary: '',
    model_name: '',
  });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');

  const algorithms = modelInfo?.available_algorithms || [
    'Linear Regression',
    'Random Forest Regressor',
    'Gradient Boosting Regressor',
  ];

  const toggleSkill = (skill) => {
    setFormData((prev) => {
      const exists = prev.skills.includes(skill);
      const nextSkills = exists
        ? prev.skills.filter((s) => s !== skill)
        : [...prev.skills, skill];
      return { ...prev, skills: nextSkills };
    });
    if (errors.skills) {
      setErrors((prev) => ({ ...prev, skills: '' }));
    }
  };

  const validate = () => {
    const nextErrors = {};
    const exp = Number(formData.experience);

    if (formData.experience === '' || Number.isNaN(exp)) {
      nextErrors.experience = 'Years of experience is required.';
    } else if (exp < 0 || exp > 45) {
      nextErrors.experience = 'Experience must be between 0 and 45 years.';
    }

    if (!formData.job_role) {
      nextErrors.job_role = 'Please select a job role.';
    }

    if (!formData.education) {
      nextErrors.education = 'Please select an education qualification.';
    }

    if (formData.skills.length === 0) {
      nextErrors.skills = 'Select at least one technical skill.';
    }

    if (!formData.employment_type) {
      nextErrors.employment_type = 'Please select an employment type.';
    }

    if (formData.previous_salary !== '') {
      const prevSal = Number(formData.previous_salary);
      if (Number.isNaN(prevSal) || prevSal < 0 || prevSal > 50000000) {
        nextErrors.previous_salary = 'Enter a valid previous annual salary in INR (0 - 5,00,00,000).';
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const payload = {
        experience: Number(formData.experience),
        job_role: formData.job_role,
        education: formData.education,
        skills: formData.skills,
        employment_type: formData.employment_type,
        previous_salary:
          formData.previous_salary === '' ? null : Number(formData.previous_salary),
        model_name: formData.model_name || null,
      };

      const result = await api.predictSalary(payload);
      onPredictionComplete(result);
    } catch (err) {
      setApiError(err.message || 'Prediction failed. Please check the backend server.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white">Employee Details</h1>
        <p className="text-sm text-slate-400 mt-1">
          Enter employee profile attributes to generate a real-time ML salary prediction.
        </p>
      </div>

      {apiError && (
        <div className="flex items-start gap-3 p-4 rounded-2xl bg-rose-500/10 border border-rose-500/40 text-rose-200 text-sm">
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Prediction Error</p>
            <p className="text-rose-300/90 mt-0.5">{apiError}</p>
          </div>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="rounded-3xl bg-[#0e1629] border border-slate-800/90 p-6 sm:p-8 space-y-6 shadow-xl"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Years of Experience */}
          <div>
            <label className="block text-sm font-medium text-slate-200 mb-2">
              Years of Experience <span className="text-rose-400">*</span>
            </label>
            <input
              type="number"
              step="0.5"
              min="0"
              max="45"
              value={formData.experience}
              onChange={(e) => {
                setFormData({ ...formData, experience: e.target.value });
                if (errors.experience) setErrors({ ...errors, experience: '' });
              }}
              placeholder="e.g. 4.5"
              className="w-full px-4 py-3 rounded-xl bg-[#131d36] border border-slate-700/80 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition"
            />
            {errors.experience && (
              <p className="text-xs text-rose-400 mt-1.5">{errors.experience}</p>
            )}
          </div>

          {/* Job Role */}
          <div>
            <label className="block text-sm font-medium text-slate-200 mb-2">
              Job Role <span className="text-rose-400">*</span>
            </label>
            <select
              value={formData.job_role}
              onChange={(e) => setFormData({ ...formData, job_role: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-[#131d36] border border-slate-700/80 text-white focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition"
            >
              {JOB_ROLES.map((role) => (
                <option key={role} value={role} className="bg-[#0e1629]">
                  {role}
                </option>
              ))}
            </select>
            {errors.job_role && (
              <p className="text-xs text-rose-400 mt-1.5">{errors.job_role}</p>
            )}
          </div>

          {/* Education Qualification */}
          <div>
            <label className="block text-sm font-medium text-slate-200 mb-2">
              Education Qualification <span className="text-rose-400">*</span>
            </label>
            <select
              value={formData.education}
              onChange={(e) => setFormData({ ...formData, education: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-[#131d36] border border-slate-700/80 text-white focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400 transition"
            >
              {EDUCATION_LEVELS.map((edu) => (
                <option key={edu} value={edu} className="bg-[#0e1629]">
                  {edu}
                </option>
              ))}
            </select>
            {errors.education && (
              <p className="text-xs text-rose-400 mt-1.5">{errors.education}</p>
            )}
          </div>

          {/* Employment Type */}
          <div>
            <label className="block text-sm font-medium text-slate-200 mb-2">
              Employment Type <span className="text-rose-400">*</span>
            </label>
            <select
              value={formData.employment_type}
              onChange={(e) => setFormData({ ...formData, employment_type: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-[#131d36] border border-slate-700/80 text-white focus:outline-none focus:border-teal-400 focus:ring-1 focus:ring-teal-400 transition"
            >
              {EMPLOYMENT_TYPES.map((type) => (
                <option key={type} value={type} className="bg-[#0e1629]">
                  {type}
                </option>
              ))}
            </select>
            {errors.employment_type && (
              <p className="text-xs text-rose-400 mt-1.5">{errors.employment_type}</p>
            )}
          </div>

          {/* Previous Salary (Optional) */}
          <div>
            <label className="block text-sm font-medium text-slate-200 mb-2">
              Previous Annual Salary (INR){' '}
              <span className="text-xs text-slate-400 font-normal">(Optional)</span>
            </label>
            <input
              type="number"
              min="0"
              step="10000"
              value={formData.previous_salary}
              onChange={(e) => {
                setFormData({ ...formData, previous_salary: e.target.value });
                if (errors.previous_salary) setErrors({ ...errors, previous_salary: '' });
              }}
              placeholder="e.g. 850000"
              className="w-full px-4 py-3 rounded-xl bg-[#131d36] border border-slate-700/80 text-white placeholder-slate-500 focus:outline-none focus:border-orange-400 focus:ring-1 focus:ring-orange-400 transition"
            />
            {errors.previous_salary && (
              <p className="text-xs text-rose-400 mt-1.5">{errors.previous_salary}</p>
            )}
          </div>

          {/* ML Algorithm Selection */}
          <div>
            <label className="block text-sm font-medium text-slate-200 mb-2">
              ML Algorithm
            </label>
            <select
              value={formData.model_name}
              onChange={(e) => setFormData({ ...formData, model_name: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-[#131d36] border border-slate-700/80 text-white focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400 transition"
            >
              <option value="" className="bg-[#0e1629]">
                Auto (Best Model: {modelInfo?.selected_model || 'Recommended'})
              </option>
              {algorithms.map((alg) => (
                <option key={alg} value={alg} className="bg-[#0e1629]">
                  {alg}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Technical Skills */}
        <div>
          <div className="flex items-center justify-between mb-2.5">
            <label className="text-sm font-medium text-slate-200">
              Technical Skills <span className="text-rose-400">*</span>
            </label>
            <span className="text-xs text-cyan-400 font-medium">
              {formData.skills.length} selected
            </span>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {AVAILABLE_SKILLS.map((skill) => {
              const selected = formData.skills.includes(skill);
              return (
                <button
                  key={skill}
                  type="button"
                  onClick={() => toggleSkill(skill)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium border transition cursor-pointer ${
                    selected
                      ? 'bg-purple-500/20 border-purple-400/70 text-white shadow-sm shadow-purple-500/20'
                      : 'bg-[#131d36] border-slate-700/80 text-slate-400 hover:text-white hover:border-slate-600'
                  }`}
                >
                  {selected && <Check className="w-3.5 h-3.5 text-cyan-400" />}
                  {skill}
                </button>
              );
            })}
          </div>
          {errors.skills && (
            <p className="text-xs text-rose-400 mt-2">{errors.skills}</p>
          )}
        </div>

        {/* Submit Button */}
        <div className="pt-2 flex items-center justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-gradient-to-r from-purple-600 via-cyan-600 to-teal-500 hover:from-purple-500 hover:via-cyan-500 hover:to-teal-400 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold text-sm shadow-lg shadow-cyan-500/20 transition cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Predicting Salary...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Predict Salary
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

