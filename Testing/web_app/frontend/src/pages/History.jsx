/**
 * History Page
 * Lists all past assignments with status and grades
 */

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';

export default function History() {
    const [assignments, setAssignments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchHistory();
    }, []);

    const fetchHistory = async () => {
        try {
            const response = await api.get('/assignments/history');
            setAssignments(response.data.assignments);
        } catch (error) {
            console.error('Error fetching history:', error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusBadge = (status) => {
        const styles = {
            uploaded: 'badge badge-info',
            analyzed: 'badge badge-warning',
            evaluated: 'badge badge-success',
        };
        return (
            <span className={styles[status]}>
                {status.charAt(0).toUpperCase() + status.slice(1)}
            </span>
        );
    };

    const getGradeColor = (grade) => {
        if (!grade) return '';
        if (grade.startsWith('A')) return 'text-green-600 font-semibold';
        if (grade.startsWith('B')) return 'text-blue-600 font-semibold';
        if (grade.startsWith('C')) return 'text-yellow-600 font-semibold';
        if (grade.startsWith('D')) return 'text-orange-600 font-semibold';
        return 'text-red-600 font-semibold';
    };

    return (
        <div className="w-full">
            <div className="mb-8 flex justify-between items-center">
                <div>
                    <h2 className="section-title mb-2">
                        Assignment History
                    </h2>
                    <p className="text-apple-gray-500">
                        View and manage your past assignment evaluations
                    </p>
                </div>

                <Link to="/analyze">
                    <button className="btn-primary inline-flex items-center gap-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        New Analysis
                    </button>
                </Link>
            </div>

            <div className="card-compact">
                {loading ? (
                    <div className="text-center py-12">
                        <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-apple-blue border-r-transparent"></div>
                        <p className="mt-4 text-sm text-apple-gray-500">Loading history...</p>
                    </div>
                ) : assignments.length === 0 ? (
                    <div className="text-center py-16">
                        <svg className="w-16 h-16 mx-auto text-apple-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <p className="text-apple-gray-500 text-lg mb-2">No past assignments found</p>
                        <Link to="/analyze" className="text-apple-blue hover:underline font-medium">Create your first analysis</Link>
                    </div>
                ) : (
                    <div className="overflow-hidden">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-apple-gray-100">
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-apple-gray-500 uppercase tracking-wider">
                                        Filename
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-apple-gray-500 uppercase tracking-wider">
                                        Status
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-apple-gray-500 uppercase tracking-wider">
                                        Score
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-apple-gray-500 uppercase tracking-wider">
                                        Grade
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-apple-gray-500 uppercase tracking-wider">
                                        Date
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-apple-gray-500 uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-apple-gray-100">
                                {assignments.map((assignment) => (
                                    <tr key={assignment._id} className="hover:bg-apple-gray-50 transition-colors">
                                        <td className="px-4 py-4 text-sm text-apple-gray-900 font-medium">
                                            {assignment.filename}
                                        </td>
                                        <td className="px-4 py-4">
                                            {getStatusBadge(assignment.status)}
                                        </td>
                                        <td className="px-4 py-4 text-sm text-apple-gray-700">
                                            {assignment.overallScore !== null
                                                ? `${(assignment.overallScore * 100).toFixed(1)}%`
                                                : '—'}
                                        </td>
                                        <td className="px-4 py-4 text-sm">
                                            <span className={getGradeColor(assignment.overallGrade)}>
                                                {assignment.overallGrade || '—'}
                                            </span>
                                        </td>
                                        <td className="px-4 py-4 text-sm text-apple-gray-500">
                                            {new Date(assignment.createdAt).toLocaleDateString('en-US', {
                                                month: 'short',
                                                day: 'numeric',
                                                year: 'numeric'
                                            })}
                                        </td>
                                        <td className="px-4 py-4">
                                            {assignment.status === 'evaluated' ? (
                                                <Link
                                                    to={`/results/${assignment._id}`}
                                                    className="text-apple-blue hover:text-blue-600 font-medium text-sm transition-colors"
                                                >
                                                    View Results →
                                                </Link>
                                            ) : assignment.status === 'analyzed' ? (
                                                <Link
                                                    to={`/analyze/${assignment._id}`}
                                                    className="text-apple-blue hover:text-blue-600 font-medium text-sm transition-colors"
                                                >
                                                    Continue →
                                                </Link>
                                            ) : (
                                                <Link
                                                    to={`/analyze/${assignment._id}`}
                                                    className="text-apple-blue hover:text-blue-600 font-medium text-sm transition-colors"
                                                >
                                                    Analyze →
                                                </Link>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
