"""
main.py
Main execution file for Assignment Checker - FIXED VERSION
"""

from models_loader import ModelLoader
from pdf_processor import PDFProcessor
from assignment_evaluator import AssignmentEvaluator
from report_generator import ReportGenerator


def get_user_reference_input(questions_dict):
    """Get reference answers from user for each detected question"""
    user_references = {}
    
    print("\n" + "="*80)
    print("PROVIDE REFERENCE ANSWERS")
    print("="*80 + "\n")
    print("For each question, please provide:")
    print("1. Reference answer")
    print("2. Expected keywords (comma-separated)\n")
    
    for q_num, q_data in sorted(questions_dict.items(), key=lambda x: int(x[0][1:])):
        print(f"\n{'-'*80}")
        print(f"{q_num}. {q_data['question']}")
        print(f"{'-'*80}")
        preview = q_data['student_answer'][:200].replace('\n', ' ')
        print(f"Student's Answer Preview: {preview}...\n")
        
        ref_answer = input(f"Enter reference answer for {q_num}: ")
        keywords_input = input(f"Enter keywords for {q_num} (comma-separated): ")
        keywords = [kw.strip() for kw in keywords_input.split(',') if kw.strip()]
        
        user_references[q_num] = {
            'reference_answer': ref_answer,
            'keywords': keywords
        }
        
        print(f"✓ Reference saved for {q_num}\n")
    
    return user_references


def main():
    """Main execution function"""
    print("="*80)
    print("ASSIGNMENT CHECKER - PDF EVALUATION SYSTEM")
    print("="*80 + "\n")
    
    # Step 1: Load Models
    print("Step 1: Loading ML Models...")
    models = ModelLoader(hf_token=None)  # Add your HF token here if needed
    
    # Step 2: Initialize components
    pdf_processor = PDFProcessor()
    evaluator = AssignmentEvaluator(models)
    report_gen = ReportGenerator()
    
    # Step 3: Get PDF path
    pdf_path = input("\nEnter PDF file path: ")
    
    # Step 4: Extract text from PDF
    print("\nStep 2: Extracting text from PDF...")
    pdf_text = pdf_processor.extract_text_from_pdf(pdf_path)
    
    if not pdf_text:
        print("Error: Could not extract text from PDF")
        return
    
    print(f"✓ Text extracted successfully ({len(pdf_text)} characters)")
    
    # Option to view extracted text
    view_text = input("\nDo you want to see the extracted text? (yes/no): ").lower()
    if view_text in ['yes', 'y']:
        print("\n" + "="*80)
        print("EXTRACTED TEXT (First 1000 characters)")
        print("="*80)
        print(pdf_text[:1000])
        print("="*80 + "\n")
    
    # Step 5: Detect questions
    print("\nStep 3: Detecting questions...")
    questions_dict = pdf_processor.detect_questions(pdf_text)
    
    if not questions_dict:
        print("⚠ No questions detected automatically.")
        use_manual = input("Switch to manual input mode? (yes/no): ").lower()
        
        if use_manual in ['yes', 'y']:
            questions_dict = pdf_processor.manual_question_input(pdf_text)
        else:
            print("Treating entire document as single answer.")
            questions_dict = {
                "Q1": {
                    "question": "Full Assignment",
                    "student_answer": pdf_text,
                    "marker": ""
                }
            }
    else:
        # Questions detected - show them
        num_questions = pdf_processor.display_detected_questions(questions_dict)
        
        # Ask user if detection is correct
        confirm = input("Is the question detection correct? (yes/no): ").lower()
        if confirm not in ['yes', 'y']:
            print("\n⚠ Switching to manual input mode...")
            questions_dict = pdf_processor.manual_question_input(pdf_text)
            
            if not questions_dict:
                print("No questions entered. Exiting.")
                return
    
    # Step 6: Get reference answers from user
    print("\nStep 4: Getting reference answers from you...")
    user_references = get_user_reference_input(questions_dict)
    
    # Step 7: Evaluate each question
    print("\nStep 5: Evaluating assignments...")
    print("This may take a few minutes depending on answer length...\n")
    
    all_results = {}
    
    for q_num in sorted(questions_dict.keys(), key=lambda x: int(x[1:])):
        print(f"Evaluating {q_num}...")
        
        student_answer = questions_dict[q_num]['student_answer']
        reference_answer = user_references[q_num]['reference_answer']
        keywords = user_references[q_num]['keywords']
        
        result = evaluator.evaluate_single_answer(student_answer, reference_answer, keywords)
        all_results[q_num] = result
        
        # Print individual report
        report_gen.print_single_question_report(
            q_num, 
            questions_dict[q_num]['question'],
            result
        )
    
    # Step 8: Print summary
    report_gen.print_summary_report(all_results)
    
    print("\n✓ Evaluation complete!")
    print("\nThank you for using Assignment Checker!")


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n\nProgram interrupted by user. Exiting...")
    except Exception as e:
        print(f"\n\nAn error occurred: {e}")
        import traceback
        traceback.print_exc()
        print("\nPlease check your input and try again.")