/**
 * Assignment Routes
 * Handles PDF upload, question extraction, evaluation, and history
 */

const express = require('express');
const multer = require('multer');
const axios = require('axios');
const path = require('path');
const fs = require('fs');
const FormData = require('form-data'); // Node.js form-data package
const Assignment = require('../models/Assignment');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Configure multer for PDF uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + '-' + file.originalname);
    }
});

const upload = multer({
    storage: storage,
    fileFilter: (req, file, cb) => {
        if (file.mimetype === 'application/pdf') {
            cb(null, true);
        } else {
            cb(new Error('Only PDF files are allowed'));
        }
    },
    limits: {
        fileSize: 10 * 1024 * 1024 // 10MB limit
    }
});

// POST /assignments/upload - Upload PDF and extract questions
router.post('/upload', authMiddleware, upload.single('pdf'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No PDF file uploaded' });
        }

        // Save assignment record to database
        const assignment = new Assignment({
            userId: req.userId,
            filename: req.file.originalname,
            pdfPath: req.file.path,
            status: 'uploaded'
        });

        await assignment.save();

        res.json({
            message: 'PDF uploaded successfully',
            assignmentId: assignment._id,
            filename: assignment.filename
        });

    } catch (error) {
        console.error('Upload error:', error);

        // Clean up uploaded file if database save fails
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }

        res.status(500).json({ error: 'Error uploading PDF' });
    }
});

// POST /assignments/:id/analyze - Extract questions from PDF
router.post('/:id/analyze', authMiddleware, async (req, res) => {
    try {
        // Find assignment and verify ownership
        const assignment = await Assignment.findOne({
            _id: req.params.id,
            userId: req.userId
        });

        if (!assignment) {
            return res.status(404).json({ error: 'Assignment not found' });
        }

        // Check if PDF file exists
        if (!fs.existsSync(assignment.pdfPath)) {
            return res.status(404).json({ error: 'PDF file not found' });
        }

        // Send PDF to Python ML service for question extraction
        const formData = new FormData();
        formData.append('file', fs.createReadStream(assignment.pdfPath), {
            filename: assignment.filename,
            contentType: 'application/pdf'
        });

        const mlResponse = await axios.post(
            `${process.env.ML_SERVICE_URL}/extract-questions`,
            formData,
            {
                headers: {
                    ...formData.getHeaders()
                },
                maxContentLength: Infinity,
                maxBodyLength: Infinity
            }
        );

        // Update assignment with extracted questions
        assignment.questions = mlResponse.data;
        assignment.status = 'analyzed';
        await assignment.save();

        res.json({
            message: 'Questions extracted successfully',
            questions: mlResponse.data
        });

    } catch (error) {
        console.error('Analysis error:', error);

        if (error.response) {
            return res.status(500).json({
                error: 'ML service error',
                details: error.response.data
            });
        }

        res.status(500).json({ error: 'Error analyzing PDF' });
    }
});

// POST /assignments/:id/evaluate - Evaluate assignment with reference answers
router.post('/:id/evaluate', authMiddleware, async (req, res) => {
    try {
        const { questions } = req.body;

        if (!questions || !Array.isArray(questions)) {
            return res.status(400).json({ error: 'Questions array is required' });
        }

        // Find assignment and verify ownership
        const assignment = await Assignment.findOne({
            _id: req.params.id,
            userId: req.userId
        });

        if (!assignment) {
            return res.status(404).json({ error: 'Assignment not found' });
        }

        // Send to Python ML service for evaluation
        const mlResponse = await axios.post(
            `${process.env.ML_SERVICE_URL}/evaluate`,
            { questions }
        );

        const { results, overallScore, overallGrade } = mlResponse.data;

        // Merge reference answers with results
        const enrichedResults = results.map((result, index) => ({
            ...result,
            questionText: assignment.questions.find(q => q.questionId === result.questionId)?.questionText,
            referenceAnswer: questions[index].referenceAnswer,
            keywords: questions[index].keywords
        }));

        // Update assignment with results
        assignment.results = enrichedResults;
        assignment.overallScore = overallScore;
        assignment.overallGrade = overallGrade;
        assignment.status = 'evaluated';
        assignment.evaluatedAt = new Date();
        await assignment.save();

        res.json({
            message: 'Evaluation completed successfully',
            results: enrichedResults,
            overallScore,
            overallGrade
        });

    } catch (error) {
        console.error('Evaluation error:', error);

        if (error.response) {
            return res.status(500).json({
                error: 'ML service error',
                details: error.response.data
            });
        }

        res.status(500).json({ error: 'Error evaluating assignment' });
    }
});

// GET /assignments/history - Get user's assignment history
router.get('/history', authMiddleware, async (req, res) => {
    try {
        const assignments = await Assignment.find({ userId: req.userId })
            .select('filename status overallScore overallGrade createdAt evaluatedAt')
            .sort({ createdAt: -1 });

        res.json({ assignments });

    } catch (error) {
        console.error('History error:', error);
        res.status(500).json({ error: 'Error fetching history' });
    }
});

// GET /assignments/:id - Get specific assignment details
router.get('/:id', authMiddleware, async (req, res) => {
    try {
        const assignment = await Assignment.findOne({
            _id: req.params.id,
            userId: req.userId
        });

        if (!assignment) {
            return res.status(404).json({ error: 'Assignment not found' });
        }

        res.json({ assignment });

    } catch (error) {
        console.error('Get assignment error:', error);
        res.status(500).json({ error: 'Error fetching assignment' });
    }
});

module.exports = router;
