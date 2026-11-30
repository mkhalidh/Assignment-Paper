/**
 * Dashboard Page - Apple-Inspired Design
 * Clean, professional interface for assignment management
 */

import { Link } from 'react-router-dom';

export default function Dashboard() {
    return (
        <div className="space-y-16 py-8">
            {/* Hero Section */}
            <section className="text-center space-y-6 animate-fade-in-up">
                <div className="inline-flex items-center justify-center p-2 bg-blue-50 text-apple-blue rounded-full text-sm font-medium mb-4">
                    <span className="bg-white px-3 py-1 rounded-full shadow-sm text-xs mr-2">New</span>
                    Advanced Question Detection Model v2.0
                </div>
                <h1 className="text-5xl font-bold text-apple-gray-900 tracking-tight leading-tight">
                    Evaluate Assignments <br />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-apple-blue to-purple-600">
                        with AI Precision
                    </span>
                </h1>
                <p className="text-xl text-apple-gray-500 max-w-2xl mx-auto">
                    Upload PDF assignments and get instant, detailed feedback on accuracy, semantics, and keywords matching.
                </p>
                <div className="flex justify-center gap-4 pt-4">
                    <Link to="/analyze">
                        <button className="btn-primary text-lg px-8 py-3 shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all">
                            Start New Analysis
                        </button>
                    </Link>
                    <Link to="/history">
                        <button className="btn-secondary text-lg px-8 py-3 bg-white hover:bg-gray-50">
                            View History
                        </button>
                    </Link>
                </div>
            </section>

            {/* Stats Section with Scroll Animation */}
            <section className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
                <div className="card p-6 text-center hover:scale-105 transition-transform duration-300">
                    <div className="text-4xl font-bold text-apple-blue mb-2">98%</div>
                    <div className="text-stone-500 font-medium">Evaluation Accuracy</div>
                </div>
                <div className="card p-6 text-center hover:scale-105 transition-transform duration-300">
                    <div className="text-4xl font-bold text-purple-600 mb-2">&lt; 10s</div>
                    <div className="text-stone-500 font-medium">Processing Time</div>
                </div>
                <div className="card p-6 text-center hover:scale-105 transition-transform duration-300">
                    <div className="text-4xl font-bold text-green-500 mb-2">AI</div>
                    <div className="text-stone-500 font-medium">NLP Powered Core</div>
                </div>
            </section>

            {/* Grading Standards Section */}
            <section className="max-w-6xl mx-auto mb-16">
                <h2 className="section-title text-center mb-12">Grading Thresholds</h2>
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                    <div className="bg-green-50 border border-green-100 p-4 rounded-apple text-center">
                        <div className="text-2xl font-bold text-green-600 mb-1">A</div>
                        <div className="text-sm font-semibold text-green-800">Excellent</div>
                        <div className="text-xs text-green-600 mt-1">&ge; 90%</div>
                    </div>
                    <div className="bg-blue-50 border border-blue-100 p-4 rounded-apple text-center">
                        <div className="text-2xl font-bold text-blue-600 mb-1">B</div>
                        <div className="text-sm font-semibold text-blue-800">Good</div>
                        <div className="text-xs text-blue-600 mt-1">80% - 89%</div>
                    </div>
                    <div className="bg-yellow-50 border border-yellow-100 p-4 rounded-apple text-center">
                        <div className="text-2xl font-bold text-yellow-600 mb-1">C</div>
                        <div className="text-sm font-semibold text-yellow-800">Satisfactory</div>
                        <div className="text-xs text-yellow-600 mt-1">70% - 79%</div>
                    </div>
                    <div className="bg-orange-50 border border-orange-100 p-4 rounded-apple text-center">
                        <div className="text-2xl font-bold text-orange-600 mb-1">D</div>
                        <div className="text-sm font-semibold text-orange-800">Poor</div>
                        <div className="text-xs text-orange-600 mt-1">60% - 69%</div>
                    </div>
                    <div className="bg-red-50 border border-red-100 p-4 rounded-apple text-center">
                        <div className="text-2xl font-bold text-red-600 mb-1">F</div>
                        <div className="text-sm font-semibold text-red-800">Fail</div>
                        <div className="text-xs text-red-600 mt-1">&lt; 60%</div>
                    </div>
                </div>
            </section>

            {/* How It Works Section */}
            <section className="max-w-6xl mx-auto mb-16">
                <h2 className="section-title text-center mb-12">How It Works</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
                    {/* Step 1 */}
                    <div className="relative p-6 pt-12 bg-white rounded-apple-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                        <div className="absolute -top-6 left-6 w-12 h-12 bg-apple-blue text-white rounded-xl flex items-center justify-center shadow-lg">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                            </svg>
                        </div>
                        <h3 className="text-xl font-semibold mb-3">1. Upload PDF</h3>
                        <p className="text-apple-gray-500 leading-relaxed text-sm">
                            Upload student assignments. Our system strictly maintains your data privacy while processing files.
                        </p>
                    </div>

                    {/* Step 2 */}
                    <div className="relative p-6 pt-12 bg-white rounded-apple-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                        <div className="absolute -top-6 left-6 w-12 h-12 bg-purple-600 text-white rounded-xl flex items-center justify-center shadow-lg">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                            </svg>
                        </div>
                        <h3 className="text-xl font-semibold mb-3">2. AI Analysis</h3>
                        <p className="text-apple-gray-500 leading-relaxed text-sm">
                            Deep learning models analyze semantics and syntax against your visual references.
                        </p>
                    </div>

                    {/* Step 3 */}
                    <div className="relative p-6 pt-12 bg-white rounded-apple-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                        <div className="absolute -top-6 left-6 w-12 h-12 bg-green-500 text-white rounded-xl flex items-center justify-center shadow-lg">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <h3 className="text-xl font-semibold mb-3">3. Detailed Report</h3>
                        <p className="text-apple-gray-500 leading-relaxed text-sm">
                            Receive a granular score breakdown for every question involved in the assessment.
                        </p>
                    </div>
                </div>
            </section>

            {/* Under the Hood Section */}
            <section className="max-w-5xl mx-auto mb-16">
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="bg-slate-900 px-8 py-6">
                        <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                            <svg className="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                            </svg>
                            Under the Hood: How it Works
                        </h2>
                        <p className="text-slate-400 mt-2">A technical deep dive into our evaluation pipeline</p>
                    </div>

                    <div className="divide-y divide-gray-100">
                        {/* Phase 1 */}
                        <div className="p-8 hover:bg-gray-50 transition-colors">
                            <div className="flex gap-6">
                                <div className="flex-shrink-0">
                                    <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center">
                                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                        </svg>
                                    </div>
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-gray-900 mb-2">Phase 1: PDF Extraction & Normalization</h3>
                                    <p className="text-gray-600 text-sm leading-relaxed">
                                        We use <strong>pdfplumber</strong> with layout-aware extraction to parse text.
                                        Questions are identified using robust <strong>Regex patterns</strong> that handle standard (<code>Q1.</code>),
                                        bracketed (<code>Q1)</code>), and even messy inline formats.
                                        <br />
                                        <em>Smart Splitting:</em> Our algorithm separates questions from answers even if they appear on the same line (e.g., "Q1... Ans...").
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Phase 2 */}
                        <div className="p-8 hover:bg-gray-50 transition-colors">
                            <div className="flex gap-6">
                                <div className="flex-shrink-0">
                                    <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-lg flex items-center justify-center">
                                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                                        </svg>
                                    </div>
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-gray-900 mb-2">Phase 2: Semantic Analysis (The Brain)</h3>
                                    <p className="text-gray-600 text-sm leading-relaxed">
                                        We use the <strong>all-MiniLM-L6-v2</strong> Transformer model from <em>sentence-transformers</em>.
                                        It converts both the student's answer and the reference answer into high-dimensional vector embeddings.
                                        Cosine similarity is then calculated to judge understanding rather than just keyword matching.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Phase 3 */}
                        <div className="p-8 hover:bg-gray-50 transition-colors">
                            <div className="flex gap-6">
                                <div className="flex-shrink-0">
                                    <div className="w-12 h-12 bg-orange-100 text-orange-600 rounded-lg flex items-center justify-center">
                                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
                                        </svg>
                                    </div>
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-gray-900 mb-2">Phase 3: Grammar & Syntax Check</h3>
                                    <p className="text-gray-600 text-sm leading-relaxed">
                                        The system employs the <strong>roberta-base-CoLA</strong> model (Corpus of Linguistic Acceptability)
                                        to probability-check sentences for grammatical correctness. It flags improper sentence structures and reduces scores for poor syntax.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Phase 4 */}
                        <div className="p-8 hover:bg-gray-50 transition-colors">
                            <div className="flex gap-6">
                                <div className="flex-shrink-0">
                                    <div className="w-12 h-12 bg-green-100 text-green-600 rounded-lg flex items-center justify-center">
                                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                        </svg>
                                    </div>
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-gray-900 mb-2">Phase 4: Result Generation</h3>
                                    <p className="text-gray-600 text-sm leading-relaxed">
                                        Scores are weighted: <strong>60% Semantic</strong> (Understanding), <strong>20% Keywords</strong> (Recall),
                                        and <strong>20% Grammar</strong> (Communication). The final weighted average determines the Grade (A-F).
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Info Section */}
            <section className="bg-apple-gray-50 rounded-apple-2xl p-8 md:p-12 mb-12">
                <div className="flex flex-col md:flex-row items-center gap-8">
                    <div className="flex-1 space-y-4">
                        <h3 className="text-2xl font-bold text-gray-900">Research-Grade Tech Stack</h3>
                        <p className="text-gray-600">
                            Built with industry-standard Python libraries including <span className="font-mono text-purple-600 bg-purple-50 px-2 py-0.5 rounded">PyTorch</span> and <span className="font-mono text-blue-600 bg-blue-50 px-2 py-0.5 rounded">Scikit-learn</span>.
                        </p>
                    </div>
                    <div className="flex-1 w-full relative h-64 bg-white rounded-apple-xl shadow-inner border border-gray-100 flex items-center justify-center overflow-hidden">
                        <div className="absolute inset-0 bg-grid-slate-100 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))]"></div>
                        <div className="relative text-center">
                            <div className="text-6xl mb-4">
                                <svg className="w-20 h-20 mx-auto text-apple-blue" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                                </svg>
                            </div>
                            <div className="text-sm font-mono text-gray-400">Embedding Dim: 384 | Hidden Layers: 6</div>
                        </div>
                    </div>
                </div>
            </section>
        </div>

    );
}
