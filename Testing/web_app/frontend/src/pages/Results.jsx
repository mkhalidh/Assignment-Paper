/**
 * Results Page - Apple-Inspired Design
 * Professional display of evaluation results with detailed feedback
 */

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';

export default function Results() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [assignment, setAssignment] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchResults();
    }, [id]);

    const fetchResults = async () => {
        try {
            const response = await api.get(`/assignments/${id}`);
            setAssignment(response.data.assignment);
        } catch (error) {
            console.error('Error fetching results:', error);
        } finally {
            setLoading(false);
        }
    };

    const getScoreColor = (score) => {
        if (score >= 0.9) return 'text-green-600';
        if (score >= 0.7) return 'text-blue-600';
        if (score >= 0.5) return 'text-yellow-600';
        return 'text-red-600';
    };

    const getGradeBadge = (grade) => {
        if (grade.startsWith('A')) return 'badge badge-success';
        if (grade.startsWith('B')) return 'badge badge-info';
        if (grade.startsWith('C')) return 'badge badge-warning';
        if (grade.startsWith('D')) return 'badge badge-warning';
        return 'badge badge-error';
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-white">
                <div className="text-center">
                    <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-apple-blue border-r-transparent mb-4"></div>
                    <p className="text-apple-gray-500">Loading results...</p>
                </div>
            </div>
        );
    }

    if (!assignment || !assignment.results) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-white">
                <div className="text-center">
                    <p className="text-apple-gray-500">No results found</p>
                    <button onClick={() => navigate('/dashboard')} className="btn-primary mt-4">
                        Back to Dashboard
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-white">
            {/* Header */}
            <header className="border-b border-apple-gray-100 bg-white">
                <div className="max-w-6xl mx-auto px-6 py-5">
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
            <main className="max-w-6xl mx-auto px-6 py-12">
                {/* Title */}
                <div className="mb-12">
                    <h1 className="section-title mb-2">Evaluation Results</h1>
                    <p className="text-apple-gray-500">{assignment.filename}</p>
                </div>

                {/* Overall Score Card */}
                <div className="card mb-12 bg-gradient-to-br from-blue-50 to-white border-blue-100">
                    <div className="text-center">
                        <p className="text-sm font-semibold text-apple-gray-500 uppercase tracking-wide mb-4">
                            Overall Performance
                        </p>
                        <div className="flex items-center justify-center gap-12 mb-2">
                            <div>
                                <div className={`text-6xl font-bold ${getScoreColor(assignment.overallScore)} mb-2`}>
                                    {(assignment.overallScore * 100).toFixed(1)}%
                                </div>
                                <p className="text-sm text-apple-gray-500 font-medium">Score</p>
                            </div>
                            <div>
                                <span className={`${getGradeBadge(assignment.overallGrade)} text-xl px-6 py-3`}>
                                    {assignment.overallGrade}
                                </span>
                                <p className="text-sm text-apple-gray-500 font-medium mt-2">Grade</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Question Results */}
                <div className="space-y-8">
                    <h2 className="text-2xl font-semibold text-apple-gray-900 mb-6">Question Breakdown</h2>

                    {assignment.results.map((result, index) => (
                        <div key={result.questionId} className="card">
                            {/* Question Header */}
                            <div className="border-b border-apple-gray-100 pb-6 mb-6">
                                <div className="flex justify-between items-start mb-3">
                                    <h3 className="text-xl font-semibold text-apple-gray-900 flex-1">
                                        Question {index + 1}: {result.questionText}
                                    </h3>
                                    <span className={getGradeBadge(result.grade)}>
                                        {result.grade}
                                    </span>
                                </div>
                                <div className={`text-4xl font-bold ${getScoreColor(result.overallScore)}`}>
                                    {(result.overallScore * 100).toFixed(1)}%
                                </div>
                            </div>

                            {/* Score Breakdown */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                                <div className="bg-blue-50 p-5 rounded-apple border border-blue-100">
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="text-sm font-semibold text-apple-gray-600">Keywords</span>
                                        <span className="text-xs text-apple-gray-500">20%</span>
                                    </div>
                                    <div className={`text-3xl font-bold ${getScoreColor(result.keywordScore)}`}>
                                        {(result.keywordScore * 100).toFixed(0)}%
                                    </div>
                                </div>
                                <div className="bg-purple-50 p-5 rounded-apple border border-purple-100">
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="text-sm font-semibold text-apple-gray-600">Semantics</span>
                                        <span className="text-xs text-apple-gray-500">45%</span>
                                    </div>
                                    <div className={`text-3xl font-bold ${getScoreColor(result.semanticScore)}`}>
                                        {(result.semanticScore * 100).toFixed(0)}%
                                    </div>
                                </div>
                                <div className="bg-green-50 p-5 rounded-apple border border-green-100">
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="text-sm font-semibold text-apple-gray-600">Grammar</span>
                                        <span className="text-xs text-apple-gray-500">35%</span>
                                    </div>
                                    <div className={`text-3xl font-bold ${getScoreColor(result.syntaxScore)}`}>
                                        {(result.syntaxScore * 100).toFixed(0)}%
                                    </div>
                                </div>
                            </div>

                            {/* Keywords Section */}
                            <div className="mb-6">
                                <h4 className="text-sm font-semibold text-apple-gray-700 mb-3">Keywords Analysis</h4>
                                <div className="flex flex-wrap gap-2">
                                    {result.matchedKeywords.map((keyword, i) => (
                                        <span key={i} className="badge badge-success">
                                            <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                            </svg>
                                            {keyword}
                                        </span>
                                    ))}
                                    {result.missingKeywords.map((keyword, i) => (
                                        <span key={i} className="badge badge-error">
                                            <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                            </svg>
                                            {keyword}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            {/* Semantic Issues */}
                            {result.semanticIssues && result.semanticIssues.length > 0 && (
                                <div className="mb-6">
                                    <h4 className="text-sm font-semibold text-apple-gray-700 mb-3">Semantic Issues</h4>
                                    <div className="space-y-3">
                                        {result.semanticIssues.map((issue, i) => (
                                            <div key={i} className="bg-yellow-50 border border-yellow-200 p-4 rounded-apple">
                                                <div className="flex items-start gap-3">
                                                    <span className="flex-shrink-0 w-6 h-6 bg-yellow-200 text-yellow-700 rounded-full flex items-center justify-center text-xs font-bold">
                                                        {issue.sentence_number}
                                                    </span>
                                                    <div className="flex-1">
                                                        <p className="text-sm font-semibold text-yellow-800 mb-1">{issue.issue}</p>
                                                        <p className="text-sm text-apple-gray-700 mb-2">{issue.sentence}</p>
                                                        <p className="text-xs text-apple-gray-500">
                                                            Similarity: {(issue.similarity * 100).toFixed(1)}%
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Syntax Issues */}
                            {result.syntaxIssues && result.syntaxIssues.length > 0 && (
                                <div>
                                    <h4 className="text-sm font-semibold text-apple-gray-700 mb-3">Grammar & Syntax Issues</h4>
                                    <div className="space-y-3">
                                        {result.syntaxIssues.map((issue, i) => (
                                            <div key={i} className="bg-red-50 border border-red-200 p-4 rounded-apple">
                                                <div className="flex items-start gap-3">
                                                    <span className="flex-shrink-0 w-6 h-6 bg-red-200 text-red-700 rounded-full flex items-center justify-center text-xs font-bold">
                                                        {issue.sentence_number}
                                                    </span>
                                                    <div className="flex-1">
                                                        <p className="text-sm font-semibold text-red-800 mb-1">{issue.issue}</p>
                                                        <p className="text-sm text-apple-gray-700 mb-2">{issue.sentence}</p>
                                                        {issue.suggestion && (
                                                            <p className="text-xs text-apple-gray-600 italic">
                                                                💡 {issue.suggestion}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </main>

            {/* Footer */}
            <footer className="border-t border-apple-gray-100 mt-20">
                <div className="max-w-6xl mx-auto px-6 py-8">
                    <p className="text-center text-xs text-apple-gray-400">
                        ML-powered assignment evaluation system
                    </p>
                </div>
            </footer>
        </div>
    );
}
