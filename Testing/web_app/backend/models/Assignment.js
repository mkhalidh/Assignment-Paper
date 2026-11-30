/**
 * Assignment Model
 * Stores assignment data, questions, and evaluation results
 */

const mongoose = require('mongoose');

const questionResultSchema = new mongoose.Schema({
    questionId: String,
    questionText: String,
    studentAnswer: String,
    referenceAnswer: String,
    keywords: [String],
    keywordScore: Number,
    semanticScore: Number,
    syntaxScore: Number,
    overallScore: Number,
    grade: String,
    matchedKeywords: [String],
    missingKeywords: [String],
    semanticIssues: [mongoose.Schema.Types.Mixed],
    syntaxIssues: [mongoose.Schema.Types.Mixed]
}, { _id: false });

const assignmentSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    filename: {
        type: String,
        required: true
    },
    pdfPath: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ['uploaded', 'analyzed', 'evaluated'],
        default: 'uploaded'
    },
    questions: [{
        questionId: String,
        questionText: String,
        studentAnswer: String
    }],
    results: [questionResultSchema],
    overallScore: {
        type: Number,
        default: null
    },
    overallGrade: {
        type: String,
        default: null
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    evaluatedAt: {
        type: Date,
        default: null
    }
});

module.exports = mongoose.model('Assignment', assignmentSchema);
