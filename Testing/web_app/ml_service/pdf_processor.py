"""
pdf_processor.py
Professional PDF extraction and question detection using pdfplumber
Handles spacing issues intelligently without hard-coded word lists
"""

import re
import pdfplumber
from wordsegment import load, segment

# Load word segmentation model once
load()


class PDFProcessor:
    """Handle PDF extraction and question detection with layout awareness"""
    
    def __init__(self, debug=False):
        self.debug = debug
        self._log("PDFProcessor initialized")
    
    def _log(self, message):
        """Debug logging"""
        if self.debug:
            print(f"[DEBUG] {message}")
    
    def extract_text_from_pdf(self, pdf_path):
        """
        Extract text from PDF using pdfplumber with layout awareness
        Returns clean, properly spaced text
        """
        try:
            self._log(f"Opening PDF: {pdf_path}")
            
            with pdfplumber.open(pdf_path) as pdf:
                full_text = []
                
                for page_num, page in enumerate(pdf.pages, 1):
                    self._log(f"Processing page {page_num}/{len(pdf.pages)}")
                    
                    # Extract text with layout preservation
                    page_text = page.extract_text(
                        x_tolerance=3,  # Horizontal tolerance for grouping chars
                        y_tolerance=3,  # Vertical tolerance for grouping lines
                        layout=True     # Preserve layout structure
                    )
                    
                    if page_text:
                        full_text.append(page_text)
                    
                    # Alternative: Use words extraction if text is still broken
                    if page_text and self._has_severe_spacing_issues(page_text):
                        self._log(f"Page {page_num} has spacing issues, trying word-level extraction")
                        page_text = self._extract_with_words(page)
                        full_text[-1] = page_text
                
                raw_text = "\n\n".join(full_text)
                self._log(f"Raw text extracted: {len(raw_text)} characters")
                
                # Apply intelligent normalization
                normalized_text = self.normalize_spacing(raw_text)
                
                self._log(f"Normalized text: {len(normalized_text)} characters")
                return normalized_text
                
        except Exception as e:
            print(f"Error extracting PDF: {e}")
            import traceback
            traceback.print_exc()
            return None
    
    def _extract_with_words(self, page):
        """
        Extract text using word-level positional data
        Rebuilds text based on word positions
        """
        words = page.extract_words(
            x_tolerance=3,
            y_tolerance=3,
            keep_blank_chars=False
        )
        
        if not words:
            return ""
        
        # Group words by lines based on y-position
        lines = {}
        for word in words:
            y_pos = round(word['top'], 1)  # Group by vertical position
            if y_pos not in lines:
                lines[y_pos] = []
            lines[y_pos].append(word)
        
        # Sort lines by vertical position
        sorted_lines = sorted(lines.items(), key=lambda x: x[0])
        
        # Reconstruct text line by line
        text_lines = []
        for y_pos, line_words in sorted_lines:
            # Sort words in line by horizontal position
            line_words.sort(key=lambda w: w['x0'])
            
            # Join words with appropriate spacing
            line_text = ' '.join(w['text'] for w in line_words)
            text_lines.append(line_text)
        
        return '\n'.join(text_lines)
    
    def _has_severe_spacing_issues(self, text):
        """
        Check if text has severe spacing problems
        Returns True if many long merged tokens exist
        """
        # Sample first 500 chars
        sample = text[:500]
        tokens = re.findall(r'\b\w+\b', sample)
        
        if not tokens:
            return False
        
        # Count tokens longer than 20 chars (likely merged)
        long_tokens = [t for t in tokens if len(t) > 20]
        
        # If more than 20% are suspiciously long, we have issues
        return len(long_tokens) / len(tokens) > 0.2
    
    def normalize_spacing(self, text):
        """
        Intelligently normalize spacing using probabilistic segmentation
        Only applies to clearly merged lowercase tokens
        """
        self._log("Starting spacing normalization")
        
        # First, basic cleanup
        text = self._basic_cleanup(text)
        
        # Find and fix merged tokens
        text = self._fix_merged_tokens(text)
        
        # Final cleanup
        text = self._final_cleanup(text)
        
        return text
    
    def _basic_cleanup(self, text):
        """Apply minimal pattern-based fixes"""
        # Fix obvious patterns without hard-coding words
        
        # Fix lowercase followed by uppercase (camelCase)
        text = re.sub(r'([a-z])([A-Z])', r'\1 \2', text)
        
        # Fix digit-letter boundaries
        text = re.sub(r'(\d)([A-Za-z])', r'\1 \2', text)
        text = re.sub(r'([A-Za-z])(\d)', r'\1 \2', text)
        
        # Fix punctuation-letter boundaries (but not apostrophes)
        text = re.sub(r'([.!?,;:])([A-Za-z])', r'\1 \2', text)
        
        # Fix sentence endings
        text = re.sub(r'([a-z])\.([A-Z])', r'\1. \2', text)
        
        return text
    
    def _fix_merged_tokens(self, text):
        """
        Use probabilistic word segmentation on merged tokens
        Only targets long lowercase sequences
        """
        def segment_token(match):
            token = match.group(0)
            
            # Only segment if:
            # 1. All lowercase
            # 2. Length > 15 (likely merged)
            # 3. No numbers
            if not token.islower() or len(token) < 15 or any(c.isdigit() for c in token):
                return token
            
            # Use wordsegment library for probabilistic segmentation
            segmented = segment(token)
            
            # Only use segmentation if it produces multiple reasonable words
            if len(segmented) > 1 and all(len(w) > 2 for w in segmented):
                self._log(f"Segmented: '{token}' -> '{' '.join(segmented)}'")
                return ' '.join(segmented)
            
            return token
        
        # Apply segmentation to long lowercase tokens
        text = re.sub(r'\b[a-z]{15,}\b', segment_token, text)
        
        return text
    
    def _final_cleanup(self, text):
        """Final text cleanup"""
        # Remove multiple spaces
        text = re.sub(r' +', ' ', text)
        
        # Normalize line breaks
        text = re.sub(r'\n\s*\n\s*\n+', '\n\n', text)
        
        # Clean spaces around newlines
        text = re.sub(r' *\n *', '\n', text)
        
        # Remove leading/trailing whitespace per line
        lines = [line.strip() for line in text.split('\n')]
        text = '\n'.join(lines)
        
        return text.strip()
    
    def detect_questions(self, text):
        """
        Detect questions using flexible pattern matching
        Handles broken formats like "Questi on 1" or "Q u e s t i o n 2"
        """
        self._log("Starting question detection")
        
        questions_dict = {}
        
        # Try multiple detection strategies
        strategies = [
            self._detect_standard_format,
            self._detect_broken_format,
            self._detect_short_format,
            self._detect_numbered_format
        ]
        
        for strategy in strategies:
            questions_dict = strategy(text)
            if len(questions_dict) >= 2:  # Need at least 2 questions to confirm
                self._log(f"Strategy '{strategy.__name__}' found {len(questions_dict)} questions")
                break
        
        return questions_dict
    
    def _detect_standard_format(self, text):
        """Detect: Question 1:, Question 2), etc."""
        pattern = r'Question\s*(\d+)\s*[:.)]'
        return self._extract_questions_by_pattern(text, pattern, 'standard')
    
    def _detect_broken_format(self, text):
        """Detect: Questi on 1:, Q u e s t i o n 2:, etc."""
        # Handle spaces within "Question" word
        pattern = r'Q\s*u?\s*e?\s*s?\s*t?\s*i?\s*o?\s*n\s+(\d+)\s*:'
        return self._extract_questions_by_pattern(text, pattern, 'broken')
    
    def _detect_short_format(self, text):
        """Detect: Q1:, Q2), Q 1., etc."""
        pattern = r'\bQ\s*(\d+)\s*[:.)]'
        return self._extract_questions_by_pattern(text, pattern, 'short')
    
    def _detect_numbered_format(self, text):
        """Detect: 1., 2), 1:, etc. at line start"""
        pattern = r'^(\d+)[.:)]'
        return self._extract_questions_by_pattern(text, pattern, 'numbered', multiline=True)
    
    def _extract_questions_by_pattern(self, text, pattern, format_type, multiline=False):
        """
        Generic question extraction by regex pattern
        """
        flags = re.IGNORECASE | (re.MULTILINE if multiline else 0)
        matches = list(re.finditer(pattern, text, flags))
        
        if not matches:
            return {}
        
        questions_dict = {}
        
        for i, match in enumerate(matches):
            q_num = int(match.group(1))
            
            # Extract question text (rest of line after marker)
            question_line_start = match.end()
            question_line_end = text.find('\n', question_line_start)
            if question_line_end == -1:
                question_line_end = len(text)
            
            question_text = text[question_line_start:question_line_end].strip()
            
            # If question text is empty or too short, try next line
            if len(question_text) < 5:
                next_line_start = question_line_end + 1
                next_line_end = text.find('\n', next_line_start)
                if next_line_end == -1:
                    next_line_end = len(text)
                potential_question = text[next_line_start:next_line_end].strip()
                
                # Check if it looks like a question (not another question marker)
                if potential_question and not re.match(pattern, potential_question, flags):
                    question_text = potential_question
                    answer_start = next_line_end + 1
                else:
                    answer_start = question_line_end + 1
            else:
                answer_start = question_line_end + 1
            
            # Extract answer (until next question or end)
            if i < len(matches) - 1:
                answer_end = matches[i + 1].start()
            else:
                answer_end = len(text)
            
            answer_text = text[answer_start:answer_end].strip()
            
            # Clean answer: remove leading "Ans)" or "Answer:" markers
            answer_text = re.sub(
                r'^(Ans|Answer)\s*[:.)]\s*',
                '',
                answer_text,
                flags=re.IGNORECASE
            ).strip()
            
            # Clean answer: remove trailing question markers
            answer_text = re.sub(
                r'(Question\s*\d+|Q\s*\d+|\d+[.:]).*$',
                '',
                answer_text,
                flags=re.IGNORECASE | re.MULTILINE
            ).strip()
            
            # Handle fragments that should be part of question
            # (e.g., "Explain why" on question line, "or why not" on next line)
            if answer_text and len(answer_text) < 30:
                first_line = answer_text.split('\n')[0]
                if re.match(r'^(or|and|but)\b', first_line, re.IGNORECASE):
                    question_text = f"{question_text} {first_line}"
                    remaining = '\n'.join(answer_text.split('\n')[1:])
                    answer_text = remaining.strip()
            
            questions_dict[f"Q{q_num}"] = {
                'question': question_text or f"Question {q_num}",
                'student_answer': answer_text or "[No answer detected]",
                'marker': f"Question {q_num}:",
                'format': format_type
            }
        
        return questions_dict
    
    def display_detected_questions(self, questions_dict):
        """Display detected questions in readable format"""
        print("\n" + "="*80)
        print("DETECTED QUESTIONS")
        print("="*80 + "\n")
        
        if not questions_dict:
            print("⚠ No questions detected automatically!")
            return 0
        
        for q_num in sorted(questions_dict.keys(), key=lambda x: int(x[1:])):
            q_data = questions_dict[q_num]
            print(f"\n{q_num}. {q_data['question']}")
            
            # Show answer preview
            answer = q_data['student_answer']
            preview = ' '.join(answer[:150].split())  # Normalize spaces
            if preview:
                print(f"Answer Preview: {preview}{'...' if len(answer) > 150 else ''}")
            else:
                print("Answer Preview: [Empty]")
            print("-" * 80)
        
        print(f"\nTotal: {len(questions_dict)} questions detected")
        print(f"Format: {questions_dict['Q1']['format']}\n")
        return len(questions_dict)
    
    def manual_question_input(self, extracted_text=None):
        """
        Manual input fallback when automatic detection fails
        """
        questions_dict = {}
        
        print("\n" + "="*80)
        print("MANUAL QUESTION INPUT MODE")
        print("="*80 + "\n")
        
        if extracted_text:
            print("Extracted text preview (first 500 chars):")
            print("-" * 80)
            print(extracted_text[:500])
            print("-" * 80 + "\n")
            
            print("Options:")
            print("1. Manually enter questions and answers")
            print("2. View full extracted text")
            choice = input("Choose (1 or 2): ").strip()
            
            if choice == '2':
                print("\n" + "="*80)
                print("FULL EXTRACTED TEXT")
                print("="*80)
                print(extracted_text)
                print("="*80 + "\n")
        
        try:
            num_questions = int(input("How many questions are in the assignment? "))
        except ValueError:
            print("Invalid number. Using 1 question.")
            num_questions = 1
        
        for i in range(1, num_questions + 1):
            print(f"\n{'='*60}")
            print(f"QUESTION {i}")
            print(f"{'='*60}")
            
            question_text = input(f"Enter Question {i} text: ").strip()
            
            print(f"\nEnter Student's Answer for Question {i}")
            print("(Type 'END' on a new line when finished):\n")
            
            answer_lines = []
            while True:
                line = input()
                if line.strip().upper() == 'END':
                    break
                answer_lines.append(line)
            
            answer_text = '\n'.join(answer_lines).strip()
            
            questions_dict[f"Q{i}"] = {
                'question': question_text or f"Question {i}",
                'student_answer': answer_text or "[No answer provided]",
                'marker': f"Q{i}:",
                'format': 'manual'
            }
            
            print(f"✓ Question {i} saved!")
        
        return questions_dict