// import React, { useEffect, useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import {
//     Mic,
//     BriefcaseBusiness,
//     GraduationCap,
//     Code2,
//     Users,
//     BrainCircuit,
//     ArrowRight,
//     Plus,
//     Award,
//     FileText,
//     TrendingUp,
//     Eye,
//     Trash2,
//     Clock,
//     Loader2,
//     X,
//     CheckCircle,
//     AlertCircle,
// } from 'lucide-react';

// import interviewService from '../../services/interviewService';

// const InterviewSetupPage = () => {
//     const navigate = useNavigate();

//     const [formData, setFormData] = useState({
//         role: '',
//         experience: 'Fresher',
//         interviewType: 'technical',
//         difficulty: 'medium',
//         totalQuestions: 5,
//         interviewMode: 'text',
//     });

//     const [interviews, setInterviews] = useState([]);
//     const [loading, setLoading] = useState(false);
//     const [historyLoading, setHistoryLoading] = useState(true);
//     const [error, setError] = useState('');
//     const [showSetup, setShowSetup] = useState(false);
//     const [deletingId, setDeletingId] = useState(null);

//     useEffect(() => {
//         fetchInterviewHistory();
//     }, []);

//     const fetchInterviewHistory = async () => {
//         try {
//             setHistoryLoading(true);

//             const response = await interviewService.getInterviewHistory();

//             if (response.success) {
//                 setInterviews(response.interviews || []);
//             }
//         } catch (err) {
//             console.error('Interview history error:', err);
//         } finally {
//             setHistoryLoading(false);
//         }
//     };

//     const handleChange = (e) => {
//         const { name, value } = e.target;

//         setFormData((prev) => ({
//             ...prev,
//             [name]: name === 'totalQuestions' ? Number(value) : value,
//         }));
//     };

//     const handleStartInterview = async (e) => {
//         e.preventDefault();

//         if (!formData.role.trim()) {
//             setError('Please enter the job role.');
//             return;
//         }

//         try {
//             setLoading(true);
//             setError('');

//             const response = await interviewService.startInterview(formData);

//             if (response.success) {
//                 navigate(`/interview/${response.interview._id}`, {
//                     state: {
//                         interviewMode: formData.interviewMode,
//                     },
//                 });
//             } else {
//                 setError(response.message || 'Unable to start interview.');
//             }
//         } catch (err) {
//             setError(
//                 err.response?.data?.message ||
//                 'Something went wrong. Please try again.'
//             );
//         } finally {
//             setLoading(false);
//         }
//     };

//     const handleDelete = async (id) => {
//         const confirmed = window.confirm(
//             'Are you sure you want to delete this interview?'
//         );

//         if (!confirmed) return;

//         try {
//             setDeletingId(id);

//             await interviewService.deleteInterview(id);

//             setInterviews((prev) =>
//                 prev.filter((interview) => interview._id !== id)
//             );
//         } catch (err) {
//             alert(
//                 err.response?.data?.message ||
//                 'Unable to delete interview.'
//             );
//         } finally {
//             setDeletingId(null);
//         }
//     };

//     const formatDate = (date) => {
//         if (!date) return 'Date unavailable';

//         return new Date(date).toLocaleDateString('en-IN', {
//             day: 'numeric',
//             month: 'short',
//             year: 'numeric',
//         });
//     };

//     const completedInterviews = interviews.filter(
//         (interview) => interview.status === 'completed'
//     );

//     const averageScore = completedInterviews.length
//         ? (
//             completedInterviews.reduce(
//                 (total, interview) => total + Number(interview.overallScore || 0),
//                 0
//             ) / completedInterviews.length
//         ).toFixed(1)
//         : '0.0';

//     const bestScore = completedInterviews.length
//         ? Math.max(
//             ...completedInterviews.map(
//                 (interview) => Number(interview.overallScore || 0)
//             )
//         ).toFixed(1)
//         : '0.0';

//     const getScoreColor = (score) => {
//         if (score >= 8) return 'bg-green-100 text-green-700';
//         if (score >= 5) return 'bg-yellow-100 text-yellow-700';
//         return 'bg-red-100 text-red-700';
//     };

//     const inputClass =
//         'w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100';

//     const labelClass = 'mb-2 block text-sm font-semibold text-gray-700';

//     return (
//         <div className="mx-auto w-full max-w-6xl space-y-8 overflow-y-auto pb-10">

//             {/* Header */}
//             <div className="flex flex-wrap items-center justify-between gap-4">
//                 <div>
//                     <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-100 text-violet-600">
//                         <BrainCircuit size={25} />
//                     </div>

//                     <h1 className="text-3xl font-bold tracking-tight text-gray-900">
//                         AI Mock Interview
//                     </h1>

//                     <p className="mt-2 text-sm text-gray-500">
//                         Practice real interview questions and improve your confidence with AI-powered feedback.
//                     </p>
//                 </div>

//                 <button
//                     onClick={() => {
//                         setError('');
//                         setShowSetup(true);
//                     }}
//                     className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-200 transition hover:bg-violet-700"
//                 >
//                     <Plus size={18} />
//                     Start New Interview
//                 </button>
//             </div>

//             {/* Statistics */}
//             <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">

//                 <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
//                     <div className="flex items-center justify-between">
//                         <div>
//                             <p className="text-sm text-gray-500">Total Interviews</p>
//                             <h2 className="mt-2 text-3xl font-bold text-gray-900">
//                                 {interviews.length}
//                             </h2>
//                         </div>

//                         <div className="rounded-xl bg-violet-100 p-3 text-violet-600">
//                             <FileText size={24} />
//                         </div>
//                     </div>
//                 </div>

//                 <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
//                     <div className="flex items-center justify-between">
//                         <div>
//                             <p className="text-sm text-gray-500">Completed</p>
//                             <h2 className="mt-2 text-3xl font-bold text-gray-900">
//                                 {completedInterviews.length}
//                             </h2>
//                         </div>

//                         <div className="rounded-xl bg-green-100 p-3 text-green-600">
//                             <CheckCircle size={24} />
//                         </div>
//                     </div>
//                 </div>

//                 <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
//                     <div className="flex items-center justify-between">
//                         <div>
//                             <p className="text-sm text-gray-500">Average Score</p>
//                             <h2 className="mt-2 text-3xl font-bold text-gray-900">
//                                 {averageScore}
//                                 <span className="ml-1 text-sm text-gray-400">/10</span>
//                             </h2>
//                         </div>

//                         <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
//                             <TrendingUp size={24} />
//                         </div>
//                     </div>
//                 </div>

//                 <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
//                     <div className="flex items-center justify-between">
//                         <div>
//                             <p className="text-sm text-gray-500">Best Score</p>
//                             <h2 className="mt-2 text-3xl font-bold text-gray-900">
//                                 {bestScore}
//                                 <span className="ml-1 text-sm text-gray-400">/10</span>
//                             </h2>
//                         </div>

//                         <div className="rounded-xl bg-yellow-100 p-3 text-yellow-600">
//                             <Award size={24} />
//                         </div>
//                     </div>
//                 </div>
//             </div>

//             {/* Interview History */}
//             <div className="rounded-2xl border border-gray-200 bg-white shadow-sm">

//                 <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 p-6">
//                     <div>
//                         <h2 className="text-xl font-bold text-gray-900">
//                             Recent Interviews
//                         </h2>

//                         <p className="mt-1 text-sm text-gray-500">
//                             Track your previous interview performance.
//                         </p>
//                     </div>

//                     <span className="rounded-full bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700">
//                         {interviews.length} Interviews
//                     </span>
//                 </div>

//                 {historyLoading ? (
//                     <div className="flex justify-center py-16">
//                         <Loader2 className="animate-spin text-violet-600" size={30} />
//                     </div>
//                 ) : interviews.length === 0 ? (
//                     <div className="px-6 py-16 text-center">
//                         <FileText className="mx-auto mb-4 text-gray-300" size={48} />

//                         <h3 className="text-lg font-semibold text-gray-800">
//                             No Interviews Yet
//                         </h3>

//                         <p className="mt-2 text-sm text-gray-500">
//                             Start your first mock interview to track your performance here.
//                         </p>

//                         <button
//                             onClick={() => setShowSetup(true)}
//                             className="mt-5 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white hover:bg-violet-700"
//                         >
//                             Start Your First Interview
//                         </button>
//                     </div>
//                 ) : (
//                     <div className="overflow-x-auto">
//                         <table className="w-full min-w-[750px] text-left">
//                             <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
//                                 <tr>
//                                     <th className="px-6 py-4">Job Role</th>
//                                     <th className="px-6 py-4">Date</th>
//                                     <th className="px-6 py-4">Difficulty</th>
//                                     <th className="px-6 py-4">Score</th>
//                                     <th className="px-6 py-4">Status</th>
//                                     <th className="px-6 py-4">Actions</th>
//                                 </tr>
//                             </thead>

//                             <tbody className="divide-y divide-gray-100">
//                                 {interviews.map((interview) => (
//                                     <tr
//                                         key={interview._id}
//                                         className="transition hover:bg-gray-50"
//                                     >
//                                         <td className="px-6 py-4">
//                                             <p className="font-semibold text-gray-800">
//                                                 {interview.role}
//                                             </p>

//                                             <p className="mt-1 text-xs capitalize text-gray-400">
//                                                 {interview.interviewType} Interview
//                                             </p>
//                                         </td>

//                                         <td className="px-6 py-4 text-sm text-gray-500">
//                                             <span className="flex items-center gap-2">
//                                                 <Clock size={14} />
//                                                 {formatDate(interview.createdAt)}
//                                             </span>
//                                         </td>

//                                         <td className="px-6 py-4 text-sm capitalize text-gray-600">
//                                             {interview.difficulty}
//                                         </td>

//                                         <td className="px-6 py-4">
//                                             {interview.status === 'completed' ? (
//                                                 <span className={`rounded-lg px-3 py-1.5 text-xs font-bold ${getScoreColor(Number(interview.overallScore || 0))}`}>
//                                                     {Number(interview.overallScore || 0).toFixed(1)}/10
//                                                 </span>
//                                             ) : (
//                                                 <span className="text-sm text-gray-400">--</span>
//                                             )}
//                                         </td>

//                                         <td className="px-6 py-4">
//                                             <span className={`rounded-full px-3 py-1 text-xs font-medium ${
//                                                 interview.status === 'completed'
//                                                     ? 'bg-green-100 text-green-700'
//                                                     : interview.status === 'in-progress'
//                                                     ? 'bg-yellow-100 text-yellow-700'
//                                                     : 'bg-gray-100 text-gray-600'
//                                             }`}>
//                                                 {interview.status}
//                                             </span>
//                                         </td>

//                                         <td className="px-6 py-4">
//                                             <div className="flex items-center gap-2">
//                                                 {interview.status === 'completed' && (
//                                                     <button
//                                                         onClick={() => navigate(`/interview/${interview._id}/report`)}
//                                                         title="View Report"
//                                                         className="rounded-lg bg-violet-50 p-2 text-violet-600 transition hover:bg-violet-100"
//                                                     >
//                                                         <Eye size={17} />
//                                                     </button>
//                                                 )}

//                                                 <button
//                                                     onClick={() => handleDelete(interview._id)}
//                                                     disabled={deletingId === interview._id}
//                                                     title="Delete Interview"
//                                                     className="rounded-lg bg-red-50 p-2 text-red-500 transition hover:bg-red-100 disabled:opacity-50"
//                                                 >
//                                                     {deletingId === interview._id ? (
//                                                         <Loader2 size={17} className="animate-spin" />
//                                                     ) : (
//                                                         <Trash2 size={17} />
//                                                     )}
//                                                 </button>
//                                             </div>
//                                         </td>
//                                     </tr>
//                                 ))}
//                             </tbody>
//                         </table>
//                     </div>
//                 )}
//             </div>

//             {/* Interview Setup Modal */}
//             {showSetup && (
//                 <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
//                     <div className="my-auto w-full max-w-3xl rounded-2xl bg-white shadow-2xl">

//                         <div className="flex items-center justify-between border-b border-gray-100 p-6">
//                             <div className="flex items-center gap-3">
//                                 <div className="rounded-xl bg-violet-100 p-3 text-violet-600">
//                                     <BriefcaseBusiness size={22} />
//                                 </div>

//                                 <div>
//                                     <h2 className="text-xl font-bold text-gray-900">
//                                         Interview Configuration
//                                     </h2>

//                                     <p className="text-sm text-gray-500">
//                                         Customize your interview before starting.
//                                     </p>
//                                 </div>
//                             </div>

//                             <button
//                                 type="button"
//                                 onClick={() => setShowSetup(false)}
//                                 className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
//                             >
//                                 <X size={22} />
//                             </button>
//                         </div>

//                         <form onSubmit={handleStartInterview} className="p-6 md:p-8">
//                             <div className="grid grid-cols-1 gap-6 md:grid-cols-2">

//                                 {/* Job Role */}
//                                 <div className="md:col-span-2">
//                                     <label className={labelClass}>
//                                         Job Role <span className="text-red-500">*</span>
//                                     </label>

//                                     <div className="relative">
//                                         <BriefcaseBusiness
//                                             size={18}
//                                             className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
//                                         />

//                                         <input
//                                             type="text"
//                                             name="role"
//                                             value={formData.role}
//                                             onChange={handleChange}
//                                             placeholder="e.g. MERN Stack Developer"
//                                             className={`${inputClass} pl-11`}
//                                             required
//                                         />
//                                     </div>
//                                 </div>

//                                 {/* Experience */}
//                                 <div>
//                                     <label className={labelClass}>
//                                         Experience Level
//                                     </label>

//                                     <div className="relative">
//                                         <GraduationCap
//                                             size={18}
//                                             className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
//                                         />

//                                         <select
//                                             name="experience"
//                                             value={formData.experience}
//                                             onChange={handleChange}
//                                             className={`${inputClass} pl-11`}
//                                         >
//                                             <option value="Fresher">Fresher</option>
//                                             <option value="0-1 years">0-1 Years</option>
//                                             <option value="1-2 years">1-2 Years</option>
//                                             <option value="2-3 years">2-3 Years</option>
//                                             <option value="3-5 years">3-5 Years</option>
//                                             <option value="5+ years">5+ Years</option>
//                                         </select>
//                                     </div>
//                                 </div>

//                                 {/* Interview Type */}
//                                 <div>
//                                     <label className={labelClass}>
//                                         Interview Type
//                                     </label>

//                                     <div className="relative">
//                                         <Users
//                                             size={18}
//                                             className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
//                                         />

//                                         <select
//                                             name="interviewType"
//                                             value={formData.interviewType}
//                                             onChange={handleChange}
//                                             className={`${inputClass} pl-11`}
//                                         >
//                                             <option value="technical">Technical</option>
//                                             <option value="hr">HR</option>
//                                             <option value="mixed">Mixed</option>
//                                         </select>
//                                     </div>
//                                 </div>

//                                 {/* Difficulty */}
//                                 <div>
//                                     <label className={labelClass}>
//                                         Difficulty Level
//                                     </label>

//                                     <div className="relative">
//                                         <BrainCircuit
//                                             size={18}
//                                             className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
//                                         />

//                                         <select
//                                             name="difficulty"
//                                             value={formData.difficulty}
//                                             onChange={handleChange}
//                                             className={`${inputClass} pl-11`}
//                                         >
//                                             <option value="easy">Easy</option>
//                                             <option value="medium">Medium</option>
//                                             <option value="hard">Hard</option>
//                                         </select>
//                                     </div>
//                                 </div>

//                                 {/* Number of Questions */}
//                                 <div>
//                                     <label className={labelClass}>
//                                         Number of Questions
//                                     </label>

//                                     <div className="relative">
//                                         <Code2
//                                             size={18}
//                                             className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
//                                         />

//                                         <select
//                                             name="totalQuestions"
//                                             value={formData.totalQuestions}
//                                             onChange={handleChange}
//                                             className={`${inputClass} pl-11`}
//                                         >
//                                             <option value={5}>5 Questions</option>
//                                             <option value={10}>10 Questions</option>
//                                             <option value={15}>15 Questions</option>
//                                         </select>
//                                     </div>
//                                 </div>
//                             </div>

//                             {/* Interview Mode Selection */}
//                             <div className="mt-8">
//                                 <label className={labelClass}>
//                                     Choose Interview Mode
//                                 </label>

//                                 <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

//                                     {/* Text-Based Mode */}
//                                     <button
//                                         type="button"
//                                         onClick={() =>
//                                             setFormData((prev) => ({
//                                                 ...prev,
//                                                 interviewMode: 'text',
//                                             }))
//                                         }
//                                         className={`rounded-xl border-2 p-5 text-left transition ${
//                                             formData.interviewMode === 'text'
//                                                 ? 'border-violet-600 bg-violet-50 ring-2 ring-violet-100'
//                                                 : 'border-gray-200 bg-white hover:border-violet-300'
//                                         }`}
//                                     >
//                                         <div className="flex items-center justify-between">
//                                             <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
//                                                 <FileText size={24} />
//                                             </div>

//                                             {formData.interviewMode === 'text' && (
//                                                 <CheckCircle className="text-violet-600" size={22} />
//                                             )}
//                                         </div>

//                                         <h3 className="mt-4 font-bold text-gray-900">
//                                             Text-Based Interview
//                                         </h3>

//                                         <p className="mt-2 text-sm text-gray-500">
//                                             Type your answers using the keyboard. Ideal for practicing written interview responses.
//                                         </p>
//                                     </button>

//                                     {/* Voice-Based Mode */}
//                                     <button
//                                         type="button"
//                                         onClick={() =>
//                                             setFormData((prev) => ({
//                                                 ...prev,
//                                                 interviewMode: 'voice',
//                                             }))
//                                         }
//                                         className={`rounded-xl border-2 p-5 text-left transition ${
//                                             formData.interviewMode === 'voice'
//                                                 ? 'border-violet-600 bg-violet-50 ring-2 ring-violet-100'
//                                                 : 'border-gray-200 bg-white hover:border-violet-300'
//                                         }`}
//                                     >
//                                         <div className="flex items-center justify-between">
//                                             <div className="rounded-xl bg-green-100 p-3 text-green-600">
//                                                 <Mic size={24} />
//                                             </div>

//                                             {formData.interviewMode === 'voice' && (
//                                                 <CheckCircle className="text-violet-600" size={22} />
//                                             )}
//                                         </div>

//                                         <h3 className="mt-4 font-bold text-gray-900">
//                                             Voice-Based Interview
//                                         </h3>

//                                         <p className="mt-2 text-sm text-gray-500">
//                                             Speak your answers using your microphone. Your speech will be converted into text for AI evaluation.
//                                         </p>
//                                     </button>

//                                 </div>
//                             </div>

//                             {/* Error */}
//                             {error && (
//                                 <div className="mt-6 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
//                                     <AlertCircle size={17} />
//                                     {error}
//                                 </div>
//                             )}

//                             {/* Start Button */}
//                             <div className="mt-8 flex flex-col-reverse gap-3 border-t border-gray-100 pt-6 sm:flex-row sm:justify-end">
//                                 <button
//                                     type="button"
//                                     onClick={() => setShowSetup(false)}
//                                     className="rounded-xl border border-gray-200 px-6 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
//                                 >
//                                     Cancel
//                                 </button>

//                                 <button
//                                     type="submit"
//                                     disabled={loading}
//                                     className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-200 transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
//                                 >
//                                     {loading ? (
//                                         <>
//                                             <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
//                                             Generating Questions...
//                                         </>
//                                     ) : (
//                                         <>
//                                             <Mic size={18} />
//                                             Start Mock Interview
//                                             <ArrowRight size={18} />
//                                         </>
//                                     )}
//                                 </button>
//                             </div>

//                             <p className="mt-3 text-center text-xs text-gray-400">
//                                 Your AI-generated interview will be saved in your interview history.
//                             </p>
//                         </form>
//                     </div>
//                 </div>
//             )}
//         </div>
//     );
// };

// export default InterviewSetupPage;

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Mic,
    BriefcaseBusiness,
    GraduationCap,
    Code2,
    Users,
    BrainCircuit,
    ArrowRight,
    Plus,
    Award,
    FileText,
    TrendingUp,
    Eye,
    Trash2,
    Clock,
    Loader2,
    X,
    CheckCircle,
    AlertCircle,
} from 'lucide-react';

import interviewService from '../../services/interviewService';

const InterviewSetupPage = () => {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        role: '',
        experience: 'Fresher',
        interviewType: 'technical',
        difficulty: 'medium',
        totalQuestions: 5,
        interviewMode: 'text',
    });

    const [interviews, setInterviews] = useState([]);
    const [loading, setLoading] = useState(false);
    const [historyLoading, setHistoryLoading] = useState(true);
    const [error, setError] = useState('');
    const [showSetup, setShowSetup] = useState(false);
    const [deletingId, setDeletingId] = useState(null);

    // Delete confirmation modal states
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [selectedInterviewId, setSelectedInterviewId] = useState(null);
    const [deleteError, setDeleteError] = useState('');

    useEffect(() => {
        fetchInterviewHistory();
    }, []);

    const fetchInterviewHistory = async () => {
        try {
            setHistoryLoading(true);

            const response = await interviewService.getInterviewHistory();

            if (response.success) {
                setInterviews(response.interviews || []);
            }
        } catch (err) {
            console.error('Interview history error:', err);
        } finally {
            setHistoryLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: name === 'totalQuestions' ? Number(value) : value,
        }));
    };

    const handleStartInterview = async (e) => {
        e.preventDefault();

        if (!formData.role.trim()) {
            setError('Please enter the job role.');
            return;
        }

        try {
            setLoading(true);
            setError('');

            const response = await interviewService.startInterview(formData);

            if (response.success) {
                navigate(`/interview/${response.interview._id}`, {
                    state: {
                        interviewMode: formData.interviewMode,
                    },
                });
            } else {
                setError(response.message || 'Unable to start interview.');
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Something went wrong. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    // Open delete confirmation modal
    const handleDelete = (id) => {
        setSelectedInterviewId(id);
        setDeleteError('');
        setShowDeleteModal(true);
    };

    // Confirm and delete interview
    const confirmDelete = async () => {
        if (!selectedInterviewId) return;

        try {
            setDeletingId(selectedInterviewId);
            setDeleteError('');

            await interviewService.deleteInterview(selectedInterviewId);

            setInterviews((prev) =>
                prev.filter(
                    (interview) => interview._id !== selectedInterviewId
                )
            );

            setShowDeleteModal(false);
            setSelectedInterviewId(null);
        } catch (err) {
            setDeleteError(
                err.response?.data?.message ||
                'Unable to delete interview. Please try again.'
            );
        } finally {
            setDeletingId(null);
        }
    };

    // Close delete modal
    const closeDeleteModal = () => {
        if (deletingId) return;

        setShowDeleteModal(false);
        setSelectedInterviewId(null);
        setDeleteError('');
    };

    const formatDate = (date) => {
        if (!date) return 'Date unavailable';

        return new Date(date).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        });
    };

    const completedInterviews = interviews.filter(
        (interview) => interview.status === 'completed'
    );

    const averageScore = completedInterviews.length
        ? (
            completedInterviews.reduce(
                (total, interview) => total + Number(interview.overallScore || 0),
                0
            ) / completedInterviews.length
        ).toFixed(1)
        : '0.0';

    const bestScore = completedInterviews.length
        ? Math.max(
            ...completedInterviews.map(
                (interview) => Number(interview.overallScore || 0)
            )
        ).toFixed(1)
        : '0.0';

    const getScoreColor = (score) => {
        if (score >= 8) return 'bg-green-100 text-green-700';
        if (score >= 5) return 'bg-yellow-100 text-yellow-700';
        return 'bg-red-100 text-red-700';
    };

    const inputClass =
        'w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100';

    const labelClass = 'mb-2 block text-sm font-semibold text-gray-700';

    return (
        <div className="mx-auto w-full max-w-6xl space-y-8 overflow-y-auto pb-10">

            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-100 text-violet-600">
                        <BrainCircuit size={25} />
                    </div>

                    <h1 className="text-3xl font-bold tracking-tight text-gray-900">
                        AI Mock Interview
                    </h1>

                    <p className="mt-2 text-sm text-gray-500">
                        Practice real interview questions and improve your confidence with AI-powered feedback.
                    </p>
                </div>

                <button
                    onClick={() => {
                        setError('');
                        setShowSetup(true);
                    }}
                    className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-200 transition hover:bg-violet-700"
                >
                    <Plus size={18} />
                    Start New Interview
                </button>
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">

                <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500">Total Interviews</p>
                            <h2 className="mt-2 text-3xl font-bold text-gray-900">
                                {interviews.length}
                            </h2>
                        </div>

                        <div className="rounded-xl bg-violet-100 p-3 text-violet-600">
                            <FileText size={24} />
                        </div>
                    </div>
                </div>

                <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500">Completed</p>
                            <h2 className="mt-2 text-3xl font-bold text-gray-900">
                                {completedInterviews.length}
                            </h2>
                        </div>

                        <div className="rounded-xl bg-green-100 p-3 text-green-600">
                            <CheckCircle size={24} />
                        </div>
                    </div>
                </div>

                <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500">Average Score</p>
                            <h2 className="mt-2 text-3xl font-bold text-gray-900">
                                {averageScore}
                                <span className="ml-1 text-sm text-gray-400">/10</span>
                            </h2>
                        </div>

                        <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
                            <TrendingUp size={24} />
                        </div>
                    </div>
                </div>

                <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500">Best Score</p>
                            <h2 className="mt-2 text-3xl font-bold text-gray-900">
                                {bestScore}
                                <span className="ml-1 text-sm text-gray-400">/10</span>
                            </h2>
                        </div>

                        <div className="rounded-xl bg-yellow-100 p-3 text-yellow-600">
                            <Award size={24} />
                        </div>
                    </div>
                </div>
            </div>

            {/* Interview History */}
            <div className="rounded-2xl border border-gray-200 bg-white shadow-sm">

                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 p-6">
                    <div>
                        <h2 className="text-xl font-bold text-gray-900">
                            Recent Interviews
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            Track your previous interview performance.
                        </p>
                    </div>

                    <span className="rounded-full bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700">
                        {interviews.length} Interviews
                    </span>
                </div>

                {historyLoading ? (
                    <div className="flex justify-center py-16">
                        <Loader2 className="animate-spin text-violet-600" size={30} />
                    </div>
                ) : interviews.length === 0 ? (
                    <div className="px-6 py-16 text-center">
                        <FileText className="mx-auto mb-4 text-gray-300" size={48} />

                        <h3 className="text-lg font-semibold text-gray-800">
                            No Interviews Yet
                        </h3>

                        <p className="mt-2 text-sm text-gray-500">
                            Start your first mock interview to track your performance here.
                        </p>

                        <button
                            onClick={() => setShowSetup(true)}
                            className="mt-5 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white hover:bg-violet-700"
                        >
                            Start Your First Interview
                        </button>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[750px] text-left">
                            <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
                                <tr>
                                    <th className="px-6 py-4">Job Role</th>
                                    <th className="px-6 py-4">Date</th>
                                    <th className="px-6 py-4">Difficulty</th>
                                    <th className="px-6 py-4">Score</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4">Actions</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100">
                                {interviews.map((interview) => (
                                    <tr
                                        key={interview._id}
                                        className="transition hover:bg-gray-50"
                                    >
                                        <td className="px-6 py-4">
                                            <p className="font-semibold text-gray-800">
                                                {interview.role}
                                            </p>

                                            <p className="mt-1 text-xs capitalize text-gray-400">
                                                {interview.interviewType} Interview
                                            </p>
                                        </td>

                                        <td className="px-6 py-4 text-sm text-gray-500">
                                            <span className="flex items-center gap-2">
                                                <Clock size={14} />
                                                {formatDate(interview.createdAt)}
                                            </span>
                                        </td>

                                        <td className="px-6 py-4 text-sm capitalize text-gray-600">
                                            {interview.difficulty}
                                        </td>

                                        <td className="px-6 py-4">
                                            {interview.status === 'completed' ? (
                                                <span className={`rounded-lg px-3 py-1.5 text-xs font-bold ${getScoreColor(Number(interview.overallScore || 0))}`}>
                                                    {Number(interview.overallScore || 0).toFixed(1)}/10
                                                </span>
                                            ) : (
                                                <span className="text-sm text-gray-400">--</span>
                                            )}
                                        </td>

                                        <td className="px-6 py-4">
                                            <span className={`rounded-full px-3 py-1 text-xs font-medium ${
                                                interview.status === 'completed'
                                                    ? 'bg-green-100 text-green-700'
                                                    : interview.status === 'in-progress'
                                                    ? 'bg-yellow-100 text-yellow-700'
                                                    : 'bg-gray-100 text-gray-600'
                                            }`}>
                                                {interview.status}
                                            </span>
                                        </td>

                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                {interview.status === 'completed' && (
                                                    <button
                                                        onClick={() => navigate(`/interview/${interview._id}/report`)}
                                                        title="View Report"
                                                        className="rounded-lg bg-violet-50 p-2 text-violet-600 transition hover:bg-violet-100"
                                                    >
                                                        <Eye size={17} />
                                                    </button>
                                                )}

                                                <button
                                                    onClick={() => handleDelete(interview._id)}
                                                    disabled={deletingId === interview._id}
                                                    title="Delete Interview"
                                                    className="rounded-lg bg-red-50 p-2 text-red-500 transition hover:bg-red-100 disabled:opacity-50"
                                                >
                                                    {deletingId === interview._id ? (
                                                        <Loader2 size={17} className="animate-spin" />
                                                    ) : (
                                                        <Trash2 size={17} />
                                                    )}
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Interview Setup Modal */}
            {showSetup && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
                    <div className="my-auto w-full max-w-3xl rounded-2xl bg-white shadow-2xl">

                        <div className="flex items-center justify-between border-b border-gray-100 p-6">
                            <div className="flex items-center gap-3">
                                <div className="rounded-xl bg-violet-100 p-3 text-violet-600">
                                    <BriefcaseBusiness size={22} />
                                </div>

                                <div>
                                    <h2 className="text-xl font-bold text-gray-900">
                                        Interview Configuration
                                    </h2>

                                    <p className="text-sm text-gray-500">
                                        Customize your interview before starting.
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={() => setShowSetup(false)}
                                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                            >
                                <X size={22} />
                            </button>
                        </div>

                        <form onSubmit={handleStartInterview} className="p-6 md:p-8">
                            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">

                                {/* Job Role */}
                                <div className="md:col-span-2">
                                    <label className={labelClass}>
                                        Job Role <span className="text-red-500">*</span>
                                    </label>

                                    <div className="relative">
                                        <BriefcaseBusiness
                                            size={18}
                                            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                                        />

                                        <input
                                            type="text"
                                            name="role"
                                            value={formData.role}
                                            onChange={handleChange}
                                            placeholder="e.g. MERN Stack Developer"
                                            className={`${inputClass} pl-11`}
                                            required
                                        />
                                    </div>
                                </div>

                                {/* Experience */}
                                <div>
                                    <label className={labelClass}>
                                        Experience Level
                                    </label>

                                    <div className="relative">
                                        <GraduationCap
                                            size={18}
                                            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                                        />

                                        <select
                                            name="experience"
                                            value={formData.experience}
                                            onChange={handleChange}
                                            className={`${inputClass} pl-11`}
                                        >
                                            <option value="Fresher">Fresher</option>
                                            <option value="0-1 years">0-1 Years</option>
                                            <option value="1-2 years">1-2 Years</option>
                                            <option value="2-3 years">2-3 Years</option>
                                            <option value="3-5 years">3-5 Years</option>
                                            <option value="5+ years">5+ Years</option>
                                        </select>
                                    </div>
                                </div>

                                {/* Interview Type */}
                                <div>
                                    <label className={labelClass}>
                                        Interview Type
                                    </label>

                                    <div className="relative">
                                        <Users
                                            size={18}
                                            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                                        />

                                        <select
                                            name="interviewType"
                                            value={formData.interviewType}
                                            onChange={handleChange}
                                            className={`${inputClass} pl-11`}
                                        >
                                            <option value="technical">Technical</option>
                                            <option value="hr">HR</option>
                                            <option value="mixed">Mixed</option>
                                        </select>
                                    </div>
                                </div>

                                {/* Difficulty */}
                                <div>
                                    <label className={labelClass}>
                                        Difficulty Level
                                    </label>

                                    <div className="relative">
                                        <BrainCircuit
                                            size={18}
                                            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                                        />

                                        <select
                                            name="difficulty"
                                            value={formData.difficulty}
                                            onChange={handleChange}
                                            className={`${inputClass} pl-11`}
                                        >
                                            <option value="easy">Easy</option>
                                            <option value="medium">Medium</option>
                                            <option value="hard">Hard</option>
                                        </select>
                                    </div>
                                </div>

                                {/* Number of Questions */}
                                <div>
                                    <label className={labelClass}>
                                        Number of Questions
                                    </label>

                                    <div className="relative">
                                        <Code2
                                            size={18}
                                            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                                        />

                                        <select
                                            name="totalQuestions"
                                            value={formData.totalQuestions}
                                            onChange={handleChange}
                                            className={`${inputClass} pl-11`}
                                        >
                                            <option value={5}>5 Questions</option>
                                            <option value={10}>10 Questions</option>
                                            <option value={15}>15 Questions</option>
                                        </select>
                                    </div>
                                </div>
                            </div>

                            {/* Interview Mode Selection */}
                            <div className="mt-8">
                                <label className={labelClass}>
                                    Choose Interview Mode
                                </label>

                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

                                    {/* Text-Based Mode */}
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setFormData((prev) => ({
                                                ...prev,
                                                interviewMode: 'text',
                                            }))
                                        }
                                        className={`rounded-xl border-2 p-5 text-left transition ${
                                            formData.interviewMode === 'text'
                                                ? 'border-violet-600 bg-violet-50 ring-2 ring-violet-100'
                                                : 'border-gray-200 bg-white hover:border-violet-300'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
                                                <FileText size={24} />
                                            </div>

                                            {formData.interviewMode === 'text' && (
                                                <CheckCircle className="text-violet-600" size={22} />
                                            )}
                                        </div>

                                        <h3 className="mt-4 font-bold text-gray-900">
                                            Text-Based Interview
                                        </h3>

                                        <p className="mt-2 text-sm text-gray-500">
                                            Type your answers using the keyboard. Ideal for practicing written interview responses.
                                        </p>
                                    </button>

                                    {/* Voice-Based Mode */}
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setFormData((prev) => ({
                                                ...prev,
                                                interviewMode: 'voice',
                                            }))
                                        }
                                        className={`rounded-xl border-2 p-5 text-left transition ${
                                            formData.interviewMode === 'voice'
                                                ? 'border-violet-600 bg-violet-50 ring-2 ring-violet-100'
                                                : 'border-gray-200 bg-white hover:border-violet-300'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className="rounded-xl bg-green-100 p-3 text-green-600">
                                                <Mic size={24} />
                                            </div>

                                            {formData.interviewMode === 'voice' && (
                                                <CheckCircle className="text-violet-600" size={22} />
                                            )}
                                        </div>

                                        <h3 className="mt-4 font-bold text-gray-900">
                                            Voice-Based Interview
                                        </h3>

                                        <p className="mt-2 text-sm text-gray-500">
                                            Speak your answers using your microphone. Your speech will be converted into text for AI evaluation.
                                        </p>
                                    </button>

                                </div>
                            </div>

                            {/* Error */}
                            {error && (
                                <div className="mt-6 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                                    <AlertCircle size={17} />
                                    {error}
                                </div>
                            )}

                            {/* Start Button */}
                            <div className="mt-8 flex flex-col-reverse gap-3 border-t border-gray-100 pt-6 sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    onClick={() => setShowSetup(false)}
                                    className="rounded-xl border border-gray-200 px-6 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-200 transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {loading ? (
                                        <>
                                            <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                                            Generating Questions...
                                        </>
                                    ) : (
                                        <>
                                            <Mic size={18} />
                                            Start Mock Interview
                                            <ArrowRight size={18} />
                                        </>
                                    )}
                                </button>
                            </div>

                            <p className="mt-3 text-center text-xs text-gray-400">
                                Your AI-generated interview will be saved in your interview history.
                            </p>
                        </form>
                    </div>
                </div>
            )}

            {/* Custom Delete Confirmation Modal */}
            {showDeleteModal && (
                <div
                    className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
                    onClick={(e) => {
                        if (e.target === e.currentTarget) {
                            closeDeleteModal();
                        }
                    }}
                >
                    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">

                        {/* Modal Header */}
                        <div className="flex items-start justify-between">
                            <div className="flex items-center gap-3">
                                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-100 text-red-600">
                                    <Trash2 size={23} />
                                </div>

                                <div>
                                    <h2 className="text-lg font-bold text-gray-900">
                                        Delete Interview?
                                    </h2>

                                    <p className="mt-1 text-sm text-gray-500">
                                        Confirmation required
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={closeDeleteModal}
                                disabled={Boolean(deletingId)}
                                className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* Modal Message */}
                        <div className="mt-6">
                            <p className="text-sm leading-6 text-gray-600">
                                Are you sure you want to delete this interview?
                                This action cannot be undone, and the interview
                                report will also be permanently removed.
                            </p>
                        </div>

                        {/* Delete Error */}
                        {deleteError && (
                            <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                                <AlertCircle size={18} className="mt-0.5 shrink-0" />
                                <span>{deleteError}</span>
                            </div>
                        )}

                        {/* Modal Buttons */}
                        <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">

                            <button
                                type="button"
                                onClick={closeDeleteModal}
                                disabled={Boolean(deletingId)}
                                className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                onClick={confirmDelete}
                                disabled={Boolean(deletingId)}
                                className="flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {deletingId ? (
                                    <>
                                        <Loader2 size={17} className="animate-spin" />
                                        Deleting...
                                    </>
                                ) : (
                                    <>
                                        <Trash2 size={17} />
                                        Delete Interview
                                    </>
                                )}
                            </button>

                        </div>
                    </div>
                </div>
            )}

        </div>
    );
};

export default InterviewSetupPage;