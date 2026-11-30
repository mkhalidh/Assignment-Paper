python main.py
```

## 📝 **Usage Example:**
```
$ python main.py

================================================================================
ASSIGNMENT CHECKER - PDF EVALUATION SYSTEM
================================================================================

Step 1: Loading ML Models...
Loading models... This may take a few minutes on first run.
Loading semantic model...
Loading syntax checker model...
All models loaded successfully!

Enter PDF file path: student_assignment.pdf

Step 2: Extracting text from PDF...
✓ Text extracted successfully (2450 characters)

Step 3: Detecting questions...

================================================================================
DETECTED QUESTIONS
================================================================================

Q1. What is machine learning?
Student Answer Preview: Machine learning is when computers learn from data...
--------------------------------------------------------------------------------
Q2. Explain supervised learning
Student Answer Preview: Supervised learning uses labeled data...
--------------------------------------------------------------------------------

Total Questions Detected: 2

Is the question detection correct? (yes/no): yes

Step 4: Getting reference answers from you...

================================================================================
PROVIDE REFERENCE ANSWERS
================================================================================

For each question, please provide:
1. Reference answer
2. Expected keywords (comma-separated)

--------------------------------------------------------------------------------
Q1. What is machine learning?
--------------------------------------------------------------------------------
Student's Answer Preview: Machine learning is when computers learn from data...

Enter reference answer for Q1: Machine learning is a subset of AI...
Enter keywords for Q1 (comma-separated): machine learning, AI, algorithms, data
✓ Reference saved for Q1

[Continue for all questions...]