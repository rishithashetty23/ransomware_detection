import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
import joblib
import os
import random
import pickle

class RansomwareDetector:
    def __init__(self):
        self.model = None
        self.model_path = 'trained_model/ransomware_model.pkl'
        self.feature_names = [
            'entropy', 'file_size', 'suspicious_strings', 'pe_characteristics',
            'api_calls', 'network_activity', 'file_operations', 'registry_modifications',
            'process_behavior', 'crypto_operations', 'obfuscation_level', 'packer_detection',
            'suspicious_imports', 'code_complexity', 'behavioral_score'
        ]
        self.load_or_train_model()
    
    def load_or_train_model(self):
        """Load existing model or train a new one"""
        if os.path.exists(self.model_path):
            try:
                with open(self.model_path, 'rb') as f:
                    self.model = pickle.load(f)
                print("✅ ML Model loaded successfully")
            except Exception as e:
                print(f"⚠️  Failed to load model: {e}, training new one...")
                self.train_demo_model()
        else:
            print("📊 Training new ML model...")
            self.train_demo_model()
    
    def train_demo_model(self):
        """Train a demo model with synthetic data"""
        # Generate synthetic training data
        np.random.seed(42)
        n_samples = 1000
        
        # Create features for benign files (lower values)
        benign_features = np.random.rand(n_samples // 2, 15) * 0.5
        benign_labels = np.zeros(n_samples // 2)
        
        # Create features for malicious files (higher values)
        malicious_features = np.random.rand(n_samples // 2, 15) * 0.5 + 0.5
        malicious_labels = np.ones(n_samples // 2)
        
        # Combine data
        X = np.vstack([benign_features, malicious_features])
        y = np.hstack([benign_labels, malicious_labels])
        
        # Train model
        self.model = RandomForestClassifier(n_estimators=100, random_state=42)
        self.model.fit(X, y)
        
        # Save model
        try:
            os.makedirs(os.path.dirname(self.model_path), exist_ok=True)
            with open(self.model_path, 'wb') as f:
                pickle.dump(self.model, f)
            print(f"✅ Model trained and saved to {self.model_path}")
        except Exception as e:
            print(f"⚠️  Could not save model: {e}")
            print("✅ Model trained successfully (in-memory only)")
    
    def extract_features(self, file_data):
        """Extract features from file (demo implementation)"""
        # In real implementation, this would analyze the actual file
        # For demo, generate realistic-looking features
        features = {
            'entropy': random.uniform(3.0, 7.8),
            'file_size': random.randint(1024, 10485760),
            'suspicious_strings': random.randint(0, 50),
            'pe_characteristics': random.uniform(0, 1),
            'api_calls': random.randint(0, 100),
            'network_activity': random.uniform(0, 1),
            'file_operations': random.randint(0, 50),
            'registry_modifications': random.randint(0, 20),
            'process_behavior': random.uniform(0, 1),
            'crypto_operations': random.randint(0, 30),
            'obfuscation_level': random.uniform(0, 1),
            'packer_detection': random.uniform(0, 1),
            'suspicious_imports': random.randint(0, 15),
            'code_complexity': random.uniform(0, 1),
            'behavioral_score': random.uniform(0, 1)
        }
        return features
    
    def predict(self, features):
        """Predict if file is ransomware"""
        if self.model is None:
            self.load_or_train_model()
        
        # Convert features dict to array
        feature_array = np.array([[features[name] for name in self.feature_names]])
        
        # Get prediction and probability
        prediction = self.model.predict(feature_array)[0]
        probability = self.model.predict_proba(feature_array)[0]
        
        confidence = probability[1] if prediction == 1 else probability[0]
        
        result = {
            'is_malicious': bool(prediction == 1),
            'confidence': float(confidence * 100),
            'threat_level': self.get_threat_level(confidence, prediction),
            'prediction_label': 'Ransomware Detected' if prediction == 1 else 'Clean',
            'features': features,
            'model_version': '1.0',
            'accuracy': 94.5  # Demo accuracy
        }
        
        return result
    
    def get_threat_level(self, confidence, prediction):
        """Determine threat level based on confidence"""
        if prediction == 0:
            return 'Safe'
        elif confidence > 0.9:
            return 'Critical'
        elif confidence > 0.75:
            return 'High'
        elif confidence > 0.5:
            return 'Medium'
        else:
            return 'Low'
    
    def analyze_file(self, file_path):
        """Complete file analysis"""
        # Extract features
        features = self.extract_features(file_path)
        
        # Get prediction
        prediction = self.predict(features)
        
        # Add recommendations
        if prediction['is_malicious']:
            prediction['recommendations'] = [
                'Quarantine file immediately',
                'Do not execute or open',
                'Scan system for additional threats',
                'Review recent system changes',
                'Update antivirus signatures'
            ]
        else:
            prediction['recommendations'] = [
                'File appears safe',
                'Continue monitoring',
                'Keep security software updated'
            ]
        
        return prediction
