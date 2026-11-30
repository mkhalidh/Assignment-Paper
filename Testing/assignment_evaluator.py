"""
assignment_evaluator.py
Core evaluation logic for assignments
"""

import re
import torch
import numpy as np
from sklearn.metrics.pairwise import cosine_similarity

class AssignmentEvaluator:
    """Core evaluation logic for assignments"""
    
    def __init__(self, models):
        self.models = models
    
    def extract_keywords_tfidf(self, text, reference_text):
        """Extract keywords using TF-IDF"""
        corpus = [text, reference_text]
        tfidf_matrix = self.models.tfidf.fit_transform(corpus)
        feature_names = self.models.tfidf.get_feature_names_out()
        
        student_scores = tfidf_matrix[0].toarray()[0]
        top_indices = student_scores.argsort()[-10:][::-1]
        keywords = [feature_names[i] for i in top_indices if student_scores[i] > 0]
        
        return keywords
    
    def check_semantics_detailed(self, student_text, reference_text):
        """Detailed semantic analysis with sentence-level breakdown"""
        # Split into sentences
        student_sentences = [s.strip() for s in re.split(r'[.!?]+', student_text) if s.strip()]
        reference_sentences = [s.strip() for s in re.split(r'[.!?]+', reference_text) if s.strip()]
        
        semantic_issues = []
        sentence_scores = []
        
        # Check each student sentence against all reference sentences
        for idx, student_sent in enumerate(student_sentences, 1):
            student_emb = self.models.semantic_model.encode([student_sent])
            ref_embs = self.models.semantic_model.encode(reference_sentences)
            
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
            inputs = self.models.grammar_tokenizer(sentence, return_tensors='pt', 
                                                   truncation=True, max_length=512)
            
            with torch.no_grad():
                outputs = self.models.grammar_model(**inputs)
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
    
    def evaluate_single_answer(self, student_answer, reference_answer, expected_keywords):
        """Evaluate a single answer"""
        # Extract keywords
        keywords = self.extract_keywords_tfidf(student_answer, reference_answer)
        
        # Keyword matching
        keyword_result = self.keyword_matching_score(student_answer, expected_keywords)
        
        # Semantic analysis
        semantic_result = self.check_semantics_detailed(student_answer, reference_answer)
        
        # Syntax analysis
        syntax_result = self.check_syntax_detailed(student_answer)
        
        # Calculate overall score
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
        
        # Assign grade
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
        
        return {
            'keywords': keywords,
            'keyword_result': keyword_result,
            'semantic_result': semantic_result,
            'syntax_result': syntax_result,
            'overall_score': overall_score,
            'grade': grade,
            'weights': weights
        }