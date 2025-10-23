from pymongo import MongoClient
from datetime import datetime
import os

class ThreatLog:
    def __init__(self):
        self.client = MongoClient(os.getenv('MONGODB_URI', 'mongodb://localhost:27017/'))
        self.db = self.client[os.getenv('DATABASE_NAME', 'ransomware_detection')]
        self.collection = self.db.threat_logs
