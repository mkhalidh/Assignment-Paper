"""
Assignment Checker - ML-based Assignment Evaluation System
Tests keyword extraction, semantic similarity, syntax checking, and content scoring
WITH ERROR DETECTION AND HIGHLIGHTING
"""

from transformers import AutoTokenizer, AutoModelForSequenceClassification, pipeline
from sentence_transformers import SentenceTransformer
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import torch
import numpy as np
import re

class AssignmentChecker:
    def __init__(self, hf_token=None):
        """Initialize all models"""
        print("Loading models... This may take a few minutes on first run.")
        
        # Semantic similarity model
        print("Loading semantic model...")
        self.semantic_model = SentenceTransformer('sentence-transformers/all-MiniLM-L6-v2')
        
        # Grammar/Syntax checker model
        print("Loading syntax checker model...")
        self.grammar_tokenizer = AutoTokenizer.from_pretrained('textattack/roberta-base-CoLA')
        self.grammar_model = AutoModelForSequenceClassification.from_pretrained('textattack/roberta-base-CoLA')
        
        # Grammar error detection model
        print("Loading grammar error detector...")
        self.error_detector = pipeline('text-classification', 
                                       model='cointegrated/roberta-large-cola-krishna2020',
                                       device=-1)  # -1 for CPU, 0 for GPU
        
        # TF-IDF for keyword extraction
        self.tfidf = TfidfVectorizer(max_features=20, stop_words='english')
        
        print("All models loaded successfully!\n")
    
    def extract_keywords_tfidf(self, text, reference_text):
        """Extract keywords using TF-IDF"""
        corpus = [text, reference_text]
        tfidf_matrix = self.tfidf.fit_transform(corpus)
        feature_names = self.tfidf.get_feature_names_out()
        
        # Get keywords from student text
        student_scores = tfidf_matrix[0].toarray()[0]
        top_indices = student_scores.argsort()[-10:][::-1]
        keywords = [feature_names[i] for i in top_indices if student_scores[i] > 0]
        
        return keywords
    
    def check_semantic_similarity(self, student_text, reference_text):
        """Check semantic similarity between student answer and reference"""
        embeddings = self.semantic_model.encode([student_text, reference_text])
        similarity = cosine_similarity([embeddings[0]], [embeddings[1]])[0][0]
        return float(similarity)
    
    def check_semantics_detailed(self, student_text, reference_text):
        """Detailed semantic analysis with sentence-level breakdown"""
        # Split into sentences
        student_sentences = [s.strip() for s in re.split(r'[.!?]+', student_text) if s.strip()]
        reference_sentences = [s.strip() for s in re.split(r'[.!?]+', reference_text) if s.strip()]
        
        semantic_issues = []
        sentence_scores = []
        
        # Check each student sentence against all reference sentences
        for idx, student_sent in enumerate(student_sentences, 1):
            student_emb = self.semantic_model.encode([student_sent])
            ref_embs = self.semantic_model.encode(reference_sentences)
            
            # Find best matching reference sentence
            similarities = cosine_similarity(student_emb, ref_embs)[0]
            max_similarity = float(np.max(similarities))
            sentence_scores.append(max_similarity)
            
            if max_similarity < 0.3:
                semantic_issues.append({
                    'sentence_number': idx,
                    'sentence': student_sent,
                    'issue': 'OFF-TOPIC or IRRELEVANT',
                    'similarity': max_similarity,
                    'severity': 'HIGH'
                })
            elif max_similarity < 0.5:
                semantic_issues.append({
                    'sentence_number': idx,
                    'sentence': student_sent,
                    'issue': 'WEAK SEMANTIC MATCH',
                    'similarity': max_similarity,
                    'severity': 'MEDIUM'
                })
        
        avg_semantic_score = float(np.mean(sentence_scores)) if sentence_scores else 0.0
        
        return {
            'score': avg_semantic_score,
            'issues': semantic_issues,
            'sentence_scores': sentence_scores
        }
    
    def check_syntax_detailed(self, text):
        """Check syntax with sentence-level error detection"""
        sentences = [s.strip() for s in re.split(r'[.!?]+', text) if s.strip()]
        
        syntax_issues = []
        sentence_scores = []
        
        for idx, sentence in enumerate(sentences, 1):
            # Check grammar correctness
            inputs = self.grammar_tokenizer(sentence, return_tensors='pt', 
                                           truncation=True, max_length=512)
            
            with torch.no_grad():
                outputs = self.grammar_model(**inputs)
                logits = outputs.logits
                probabilities = torch.softmax(logits, dim=1)
                grammar_score = probabilities[0][1].item()
            
            sentence_scores.append(grammar_score)
            
            # If score is low, mark as syntax error
            if grammar_score < 0.4:
                syntax_issues.append({
                    'sentence_number': idx,
                    'sentence': sentence,
                    'issue': 'MAJOR SYNTAX/GRAMMAR ERROR',
                    'score': grammar_score,
                    'severity': 'HIGH',
                    'suggestion': 'Sentence structure is incorrect. Check subject-verb agreement, word order, and punctuation.'
                })
            elif grammar_score < 0.65:
                syntax_issues.append({
                    'sentence_number': idx,
                    'sentence': sentence,
                    'issue': 'MINOR SYNTAX/GRAMMAR ISSUE',
                    'score': grammar_score,
                    'severity': 'MEDIUM',
                    'suggestion': 'Sentence may have grammatical issues. Review for proper grammar.'
                })
        
        avg_syntax_score = float(np.mean(sentence_scores)) if sentence_scores else 0.0
        
        return {
            'score': avg_syntax_score,
            'issues': syntax_issues,
            'sentence_scores': sentence_scores
        }
    
    def keyword_matching_score(self, student_text, expected_keywords):
        """Calculate keyword matching score with missing keywords"""
        student_lower = student_text.lower()
        matched = [kw for kw in expected_keywords if kw.lower() in student_lower]
        missing = [kw for kw in expected_keywords if kw.lower() not in student_lower]
        
        score = len(matched) / len(expected_keywords) if expected_keywords else 0
        
        return {
            'score': float(score),
            'matched': matched,
            'missing': missing
        }
    
    def evaluate_assignment(self, student_answer, reference_answer, expected_keywords=None):
        """Complete evaluation of assignment with detailed error detection"""
        print("=" * 80)
        print("DETAILED ASSIGNMENT EVALUATION REPORT")
        print("=" * 80)
        
        # 1. Keyword Extraction
        print("\n1. KEYWORD EXTRACTION (TF-IDF)")
        print("-" * 80)
        keywords = self.extract_keywords_tfidf(student_answer, reference_answer)
        print(f"Extracted Keywords: {', '.join(keywords)}")
        
        # 2. Keyword Matching (if expected keywords provided)
        keyword_result = {'score': 0, 'matched': [], 'missing': []}
        if expected_keywords:
            print("\n2. KEYWORD MATCHING ANALYSIS")
            print("-" * 80)
            keyword_result = self.keyword_matching_score(student_answer, expected_keywords)
            print(f"Expected Keywords: {', '.join(expected_keywords)}")
            print(f"✓ Matched Keywords ({len(keyword_result['matched'])}): {', '.join(keyword_result['matched'])}")
            if keyword_result['missing']:
                print(f"✗ Missing Keywords ({len(keyword_result['missing'])}): {', '.join(keyword_result['missing'])}")
            print(f"Keyword Match Score: {keyword_result['score']:.2%}")
        
        # 3. SEMANTICS - Detailed Analysis
        print("\n3. SEMANTIC ANALYSIS (Meaning & Content Relevance)")
        print("-" * 80)
        semantic_result = self.check_semantics_detailed(student_answer, reference_answer)
        print(f"Overall Semantic Score: {semantic_result['score']:.2%}")
        
        if semantic_result['issues']:
            print(f"\n⚠ SEMANTIC ISSUES DETECTED ({len(semantic_result['issues'])}):")
            for issue in semantic_result['issues']:
                print(f"\n  Sentence #{issue['sentence_number']} [{issue['severity']} SEVERITY]:")
                print(f"  Text: \"{issue['sentence']}\"")
                print(f"  Issue: {issue['issue']}")
                print(f"  Similarity: {issue['similarity']:.2%}")
        else:
            print("✓ No major semantic issues detected!")
        
        # 4. SYNTAX - Detailed Analysis
        print("\n4. SYNTAX & GRAMMAR ANALYSIS")
        print("-" * 80)
        syntax_result = self.check_syntax_detailed(student_answer)
        print(f"Overall Syntax Score: {syntax_result['score']:.2%}")
        
        if syntax_result['issues']:
            print(f"\n⚠ SYNTAX/GRAMMAR ERRORS DETECTED ({len(syntax_result['issues'])}):")
            for issue in syntax_result['issues']:
                print(f"\n  Sentence #{issue['sentence_number']} [{issue['severity']} SEVERITY]:")
                print(f"  Text: \"{issue['sentence']}\"")
                print(f"  Issue: {issue['issue']}")
                print(f"  Grammar Score: {issue['score']:.2%}")
                print(f"  💡 Suggestion: {issue['suggestion']}")
        else:
            print("✓ No syntax/grammar errors detected!")
        
        # 5. Overall Score
        print("\n5. FINAL SCORING BREAKDOWN")
        print("-" * 80)
        
        weights = {
            'keywords': 0.20,
            'semantics': 0.45,
            'syntax': 0.35
        }
        
        overall_score = (
            keyword_result['score'] * weights['keywords'] +
            semantic_result['score'] * weights['semantics'] +
            syntax_result['score'] * weights['syntax']
        )
        
        print(f"Keyword Matching:     {keyword_result['score']:.2%} (Weight: {weights['keywords']:.0%})")
        print(f"Semantic Analysis:    {semantic_result['score']:.2%} (Weight: {weights['semantics']:.0%})")
        print(f"Syntax/Grammar:       {syntax_result['score']:.2%} (Weight: {weights['syntax']:.0%})")
        print(f"\n{'='*80}")
        print(f"FINAL SCORE: {overall_score:.2%}")
        print(f"{'='*80}")
        
        # Grade assignment
        if overall_score >= 0.90:
            grade = "A+ (Excellent)"
        elif overall_score >= 0.80:
            grade = "A (Very Good)"
        elif overall_score >= 0.70:
            grade = "B (Good)"
        elif overall_score >= 0.60:
            grade = "C (Satisfactory)"
        elif overall_score >= 0.50:
            grade = "D (Needs Improvement)"
        else:
            grade = "F (Poor)"
        
        print(f"GRADE: {grade}\n")
        
        return {
            'keywords': keywords,
            'keyword_result': keyword_result,
            'semantic_result': semantic_result,
            'syntax_result': syntax_result,
            'overall_score': overall_score,
            'grade': grade
        }


# ============================================================================
# TEST EXAMPLE
# ============================================================================

if __name__ == "__main__":
    # Initialize checker
    checker = AssignmentChecker(hf_token=__import__('os').getenv('hf_token'))
    
    # Example Question: "Explain what machine learning is"
    
    reference_answer = """
    Machine learning is a subset of artificial intelligence that enables computers 
    to learn from data without being explicitly programmed. It uses algorithms to 
    identify patterns in data and make predictions or decisions based on those patterns. 
    Machine learning models improve their performance over time as they are exposed 
    to more data.
    """
    
    student_answer_good = """
    Machine learning is a branch of AI that allows systems to learn from data automatically. 
    Instead of programming explicit rules, ML algorithms find patterns in datasets and use 
    them to make predictions. The more data the model sees, the better it becomes at its task.
    """
    
    # student_answer_poor = """
    # Machine learning is when computers do stuff with numbers and make graphs. 
    # It use data for making things work good and predicts stuff. 
    # """
    student_answer_poor = """
    Machine learning is a physical machine that learns other machines by reading books.
    It mainly converts numbers into graphs so computers can see with their eyes.
    Machine learning always gives 100 percent correct results and never fails in real life.
    """

    expected_keywords = ["machine learning", "algorithms", "data", "patterns", "predictions"]
    
    # Test Good Answer
    print("\n\n" + "="*80)
    print("### TESTING GOOD STUDENT ANSWER ###")
    print("="*80)
    result1 = checker.evaluate_assignment(student_answer_good, reference_answer, expected_keywords)
    
    # Test Poor Answer
    print("\n\n" + "="*80)
    print("### TESTING POOR STUDENT ANSWER ###")
    print("="*80)
    result2 = checker.evaluate_assignment(student_answer_poor, reference_answer, expected_keywords)
    
    print("\n\n✓ Testing complete!")
    print("✓ You can now modify the answers above or add your own.")
    print("✓ To use: checker.evaluate_assignment(student_text, reference_text, keywords)")
