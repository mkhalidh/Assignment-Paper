"""
models_loader.py
Load and manage all ML models for assignment checking
"""

from transformers import AutoTokenizer, AutoModelForSequenceClassification
from sentence_transformers import SentenceTransformer
from sklearn.feature_extraction.text import TfidfVectorizer

class ModelLoader:
    """Load and manage all ML models"""
    
    def __init__(self, hf_token=None):
        print("Loading models... This may take a few minutes on first run.")
        self.hf_token = hf_token
        
        # Semantic similarity model
        print("Loading semantic model...")
        self.semantic_model = SentenceTransformer('sentence-transformers/all-MiniLM-L6-v2')
        
        # Grammar/Syntax checker model
        print("Loading syntax checker model...")
        self.grammar_tokenizer = AutoTokenizer.from_pretrained('textattack/roberta-base-CoLA')
        self.grammar_model = AutoModelForSequenceClassification.from_pretrained('textattack/roberta-base-CoLA')
        
        # TF-IDF for keyword extraction
        self.tfidf = TfidfVectorizer(max_features=20, stop_words='english')
        
        print("All models loaded successfully!\n")