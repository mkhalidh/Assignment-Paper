"""
report_generator.py
Generate detailed evaluation reports
"""

class ReportGenerator:
    """Generate detailed evaluation reports"""
    
    @staticmethod
    def print_single_question_report(q_num, question, result):
        """Print report for a single question"""
        print("\n" + "="*80)
        print(f"EVALUATION REPORT - {q_num}")
        print("="*80)
        print(f"\nQuestion: {question}")
        
        # Keyword Analysis
        print("\n1. KEYWORD EXTRACTION")
        print("-" * 80)
        print(f"Extracted Keywords: {', '.join(result['keywords'])}")
        
        print("\n2. KEYWORD MATCHING ANALYSIS")
        print("-" * 80)
        kr = result['keyword_result']
        print(f"✓ Matched Keywords ({len(kr['matched'])}): {', '.join(kr['matched']) if kr['matched'] else 'None'}")
        if kr['missing']:
            print(f"✗ Missing Keywords ({len(kr['missing'])}): {', '.join(kr['missing'])}")
        print(f"Keyword Match Score: {kr['score']:.2%}")
        
        # Semantic Analysis
        print("\n3. SEMANTIC ANALYSIS")
        print("-" * 80)
        sr = result['semantic_result']
        print(f"Overall Semantic Score: {sr['score']:.2%}")
        
        if sr['issues']:
            print(f"\n⚠ SEMANTIC ISSUES DETECTED ({len(sr['issues'])}):")
            for issue in sr['issues']:
                print(f"\n  Sentence #{issue['sentence_number']} [{issue['severity']} SEVERITY]:")
                print(f"  Text: \"{issue['sentence']}\"")
                print(f"  Issue: {issue['issue']}")
                print(f"  Similarity: {issue['similarity']:.2%}")
        else:
            print("✓ No major semantic issues detected!")
        
        # Syntax Analysis
        print("\n4. SYNTAX & GRAMMAR ANALYSIS")
        print("-" * 80)
        synr = result['syntax_result']
        print(f"Overall Syntax Score: {synr['score']:.2%}")
        
        if synr['issues']:
            print(f"\n⚠ SYNTAX/GRAMMAR ERRORS DETECTED ({len(synr['issues'])}):")
            for issue in synr['issues']:
                print(f"\n  Sentence #{issue['sentence_number']} [{issue['severity']} SEVERITY]:")
                print(f"  Text: \"{issue['sentence']}\"")
                print(f"  Issue: {issue['issue']}")
                print(f"  Grammar Score: {issue['score']:.2%}")
                print(f"  💡 Suggestion: {issue['suggestion']}")
        else:
            print("✓ No syntax/grammar errors detected!")
        
        # Final Score
        print("\n5. FINAL SCORING BREAKDOWN")
        print("-" * 80)
        weights = result['weights']
        print(f"Keyword Matching:     {kr['score']:.2%} (Weight: {weights['keywords']:.0%})")
        print(f"Semantic Analysis:    {sr['score']:.2%} (Weight: {weights['semantics']:.0%})")
        print(f"Syntax/Grammar:       {synr['score']:.2%} (Weight: {weights['syntax']:.0%})")
        print(f"\n{'='*80}")
        print(f"FINAL SCORE: {result['overall_score']:.2%}")
        print(f"GRADE: {result['grade']}")
        print(f"{'='*80}\n")
    
    @staticmethod
    def print_summary_report(all_results):
        """Print summary report for all questions"""
        print("\n" + "="*80)
        print("OVERALL ASSIGNMENT SUMMARY")
        print("="*80 + "\n")
        
        total_score = 0
        for q_num, result in all_results.items():
            print(f"{q_num}: {result['overall_score']:.2%} - {result['grade']}")
            total_score += result['overall_score']
        
        avg_score = total_score / len(all_results) if all_results else 0
        
        if avg_score >= 0.90:
            overall_grade = "A+ (Excellent)"
        elif avg_score >= 0.80:
            overall_grade = "A (Very Good)"
        elif avg_score >= 0.70:
            overall_grade = "B (Good)"
        elif avg_score >= 0.60:
            overall_grade = "C (Satisfactory)"
        elif avg_score >= 0.50:
            overall_grade = "D (Needs Improvement)"
        else:
            overall_grade = "F (Poor)"
        
        print(f"\n{'='*80}")
        print(f"OVERALL ASSIGNMENT SCORE: {avg_score:.2%}")
        print(f"OVERALL GRADE: {overall_grade}")
        print(f"{'='*80}\n")