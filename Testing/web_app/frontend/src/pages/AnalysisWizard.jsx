/**
 * Analysis Wizard - Apple-Inspired Design
 * Professional multi-step workflow for assignment evaluation
 */

import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Swal from 'sweetalert2';
import api from '../utils/api';

export default function AnalysisWizard() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [step, setStep] = useState(id ? 2 : 1);
    const [assignmentId, setAssignmentId] = useState(id || null);
    const [file, setFile] = useState(null);
    const [questions, setQuestions] = useState([]);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [referenceAnswers, setReferenceAnswers] = useState({});
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (id) {
            loadAssignment(id);
        }
    }, [id]);

    const loadAssignment = async (assignmentId) => {
        try {
            const response = await api.get(`/assignments/${assignmentId}`);
            const assignment = response.data.assignment;

            if (assignment.status === 'analyzed' || assignment.status === 'evaluated') {
                setQuestions(assignment.questions);
                setStep(3);
            }
        } catch (error) {
            console.error('Error loading assignment:', error);
            setError('Failed to load assignment');
        }
    };

    const handleFileUpload = async (e) => {
        e.preventDefault();
        if (!file) return;

        setLoading(true);
        setError('');

        try {
            const formData = new FormData();
            formData.append('pdf', file);

            const response = await api.post('/assignments/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            setAssignmentId(response.data.assignmentId);

            Swal.fire({
                title: 'Upload Successful!',
                text: 'PDF uploaded successfully. Ready to analyze.',
                icon: 'success',
                timer: 1500,
                showConfirmButton: false
            });

            setStep(2);
        } catch (err) {
            const errorMsg = err.response?.data?.error || 'Upload failed';
            setError(errorMsg);
            Swal.fire({
                title: 'Upload Failed',
                text: errorMsg,
                icon: 'error',
                confirmButtonColor: '#d33',
            });
        } finally {
            setLoading(false);
        }
    };

    const handleAnalyze = async () => {
        setLoading(true);
        setError('');

        try {
            const response = await api.post(`/assignments/${assignmentId}/analyze`);
            setQuestions(response.data.questions);

            Swal.fire({
                title: 'Analysis Complete!',
                text: `${response.data.questions.length} questions detected.`,
                icon: 'success',
                confirmButtonColor: '#007AFF',
            });

            setStep(3);
        } catch (err) {
            const errorMsg = err.response?.data?.error || 'Analysis failed';
            setError(errorMsg);
            Swal.fire({
                title: 'Analysis Failed',
                text: errorMsg,
                icon: 'error',
                confirmButtonColor: '#d33',
            });
        } finally {
            setLoading(false);
        }
    };

    const handleReferenceInput = (questionId, field, value) => {
        setReferenceAnswers((prev) => ({
            ...prev,
            [questionId]: {
                ...prev[questionId],
                [field]: value,
            },
        }));
    };

    const handleNext = () => {
        if (currentQuestionIndex < questions.length - 1) {
            setCurrentQuestionIndex(currentQuestionIndex + 1);
        }
    };

    const handlePrevious = () => {
        if (currentQuestionIndex > 0) {
            setCurrentQuestionIndex(currentQuestionIndex - 1);
        }
    };

    const handleSubmitEvaluation = async () => {
        setLoading(true);
        setError('');

        try {
            const evaluationData = questions.map((q) => ({
                questionId: q.questionId,
                studentAnswer: q.studentAnswer,
                referenceAnswer: referenceAnswers[q.questionId]?.referenceAnswer || '',
                keywords: (referenceAnswers[q.questionId]?.keywords || '')
                    .split(',')
                    .map((k) => k.trim())
                    .filter((k) => k),
            }));

            await api.post(`/assignments/${assignmentId}/evaluate`, {
                questions: evaluationData,
            });

            await Swal.fire({
                title: 'Evaluation Complete!',
                text: 'Generating detailed report...',
                icon: 'success',
                timer: 1500,
                showConfirmButton: false
            });

            navigate(`/results/${assignmentId}`);
        } catch (err) {
            const errorMsg = err.response?.data?.error || 'Evaluation failed';
            setError(errorMsg);
            Swal.fire({
                title: 'Evaluation Failed',
                text: errorMsg,
                icon: 'error',
                confirmButtonColor: '#d33',
            });
        } finally {
            setLoading(false);
        }
    };

    const currentQuestion = questions[currentQuestionIndex];
    const allQuestionsAnswered = questions.every(
        (q) => referenceAnswers[q.questionId]?.referenceAnswer && referenceAnswers[q.questionId]?.keywords
    );

    return (
        <div className="min-h-screen bg-white">
            {/* Header */}
            <header className="border-b border-apple-gray-100 bg-white">
                <div className="max-w-5xl mx-auto px-6 py-5">
                    <button
                        onClick={() => navigate('/dashboard')}
                        className="text-apple-blue hover:text-blue-600 font-medium text-sm flex items-center gap-2 transition-colors"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                        Back to Dashboard
                    </button>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-5xl mx-auto px-6 py-12">
                {/* Title */}
                <div className="mb-12">
                    <h1 className="section-title mb-3">
                        Assignment Analysis
                    </h1>
                    <p className="section-subtitle">
                        Upload, analyze, and evaluate student assignments
                    </p>
                </div>

                {/* Progress Steps */}
                <div className="flex items-center justify-center mb-12">
                    <div className="flex items-center gap-3">
                        {[1, 2, 3].map((stepNum) => (
                            <div key={stepNum} className="flex items-center">
                                <div className={`flex items-center gap-3 ${step >= stepNum ? 'text-apple-blue' : 'text-apple-gray-300'}`}>
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all ${step >= stepNum ? 'bg-apple-blue text-white shadow-apple' : 'bg-apple-gray-100 text-apple-gray-400'}`}>
                                        {stepNum}
                                    </div>
                                    <span className="font-medium text-sm hidden sm:inline">
                                        {stepNum === 1 ? 'Upload' : stepNum === 2 ? 'Analyze' : 'Evaluate'}
                                    </span>
                                </div>
                                {stepNum < 3 && (
                                    <div className={`w-16 h-0.5 mx-3 ${step > stepNum ? 'bg-apple-blue' : 'bg-apple-gray-200'}`}></div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                {error && (
                    <div className="mb-8 p-4 bg-red-50 border border-red-200 rounded-apple">
                        <p className="text-sm text-red-700">{error}</p>
                    </div>
                )}

                {/* Step Content */}
                <div className="card">
                    {/* Step 1: Upload */}
                    {step === 1 && (
                        <div>
                            <h2 className="text-2xl font-semibold text-apple-gray-900 mb-6">Upload Assignment</h2>
                            <form onSubmit={handleFileUpload}>
                                <div className="border-2 border-dashed border-apple-gray-200 rounded-apple-lg p-12 text-center hover:border-apple-blue transition-colors">
                                    <input
                                        type="file"
                                        accept=".pdf"
                                        onChange={(e) => setFile(e.target.files[0])}
                                        className="hidden"
                                        id="file-upload"
                                    />
                                    <label htmlFor="file-upload" className="cursor-pointer">
                                        <svg className="w-16 h-16 mx-auto mb-4 text-apple-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                                        </svg>
                                        {file ? (
                                            <div>
                                                <p className="text-lg font-medium text-apple-gray-900 mb-1">{file.name}</p>
                                                <p className="text-sm text-apple-gray-500">Click to change file</p>
                                            </div>
                                        ) : (
                                            <div>
                                                <p className="text-lg font-medium text-apple-gray-900 mb-1">Choose a PDF file</p>
                                                <p className="text-sm text-apple-gray-500">or drag and drop</p>
                                            </div>
                                        )}
                                    </label>
                                </div>
                                <button
                                    type="submit"
                                    disabled={!file || loading}
                                    className="btn-primary w-full mt-8"
                                >
                                    {loading ? 'Uploading...' : 'Continue'}
                                </button>
                            </form>
                        </div>
                    )}

                    {/* Step 2: Analyze */}
                    {step === 2 && (
                        <div className="text-center py-8">
                            <svg className="w-20 h-20 mx-auto mb-6 text-apple-blue" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            <h2 className="text-2xl font-semibold text-apple-gray-900 mb-3">Ready to Analyze</h2>
                            <p className="text-apple-gray-500 mb-8 max-w-md mx-auto">
                                Our ML system will extract questions and student answers from your PDF
                            </p>
                            <button
                                onClick={handleAnalyze}
                                disabled={loading}
                                className="btn-primary"
                            >
                                {loading ? 'Analyzing...' : 'Start Analysis'}
                            </button>
                        </div>
                    )}

                    {/* Step 3: Reference Input */}
                    {step === 3 && currentQuestion && (
                        <div>
                            <div className="mb-8">
                                <div className="flex justify-between items-center mb-4">
                                    <h2 className="text-2xl font-semibold text-apple-gray-900">
                                        Question {currentQuestionIndex + 1} of {questions.length}
                                    </h2>
                                    <span className="text-sm text-apple-gray-500 font-medium">
                                        {Object.keys(referenceAnswers).length} / {questions.length} completed
                                    </span>
                                </div>
                                <div className="w-full bg-apple-gray-100 rounded-full h-1.5">
                                    <div
                                        className="bg-apple-blue h-1.5 rounded-full transition-all duration-300"
                                        style={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}
                                    ></div>
                                </div>
                            </div>

                            <div className="space-y-6">
                                <div>
                                    <label className="block text-sm font-semibold text-apple-gray-700 mb-3">
                                        Question
                                    </label>
                                    <div className="bg-apple-gray-50 p-5 rounded-apple border border-apple-gray-200">
                                        <p className="text-apple-gray-900">{currentQuestion.questionText}</p>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-apple-gray-700 mb-3">
                                        Student's Answer
                                    </label>
                                    <div className="bg-apple-gray-50 p-5 rounded-apple border border-apple-gray-200 max-h-64 overflow-y-auto">
                                        <p className="text-apple-gray-700 whitespace-pre-wrap">{currentQuestion.studentAnswer}</p>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-apple-gray-700 mb-3">
                                        Reference Answer *
                                    </label>
                                    <textarea
                                        value={referenceAnswers[currentQuestion.questionId]?.referenceAnswer || ''}
                                        onChange={(e) =>
                                            handleReferenceInput(currentQuestion.questionId, 'referenceAnswer', e.target.value)
                                        }
                                        className="input-field min-h-40 resize-y"
                                        placeholder="Enter the correct answer..."
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-apple-gray-700 mb-3">
                                        Expected Keywords *
                                    </label>
                                    <input
                                        type="text"
                                        value={referenceAnswers[currentQuestion.questionId]?.keywords || ''}
                                        onChange={(e) =>
                                            handleReferenceInput(currentQuestion.questionId, 'keywords', e.target.value)
                                        }
                                        className="input-field"
                                        placeholder="machine learning, algorithm, data (comma-separated)"
                                        required
                                    />
                                    <p className="mt-2 text-xs text-apple-gray-500">Separate keywords with commas</p>
                                </div>
                            </div>

                            <div className="flex justify-between mt-10 pt-6 border-t border-apple-gray-100">
                                <button
                                    onClick={handlePrevious}
                                    disabled={currentQuestionIndex === 0}
                                    className="btn-secondary"
                                >
                                    ← Previous
                                </button>

                                {currentQuestionIndex < questions.length - 1 ? (
                                    <button onClick={handleNext} className="btn-primary">
                                        Next →
                                    </button>
                                ) : (
                                    <button
                                        onClick={handleSubmitEvaluation}
                                        disabled={!allQuestionsAnswered || loading}
                                        className="btn-primary"
                                    >
                                        {loading ? 'Evaluating...' : 'Submit for Evaluation'}
                                    </button>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
