from pymongo import MongoClient
from flask_bcrypt import Bcrypt
from datetime import datetime
import os

bcrypt = Bcrypt()

class User:
    def __init__(self):
        self.client = MongoClient(os.getenv('MONGODB_URI', 'mongodb://localhost:27017/'))
        self.db = self.client[os.getenv('DATABASE_NAME', 'ransomware_detection')]
        self.collection = self.db.users
    
    def create_user(self, username, email, password, role='user'):
        if self.collection.find_one({'$or': [{'username': username}, {'email': email}]}):
            return {'success': False, 'message': 'User already exists'}
        hashed_password = bcrypt.generate_password_hash(password).decode('utf-8')
        
        user_data = {
            'username': username,
            'email': email,
            'password': hashed_password,
            'role': role,
            'created_at': datetime.utcnow(),
            'is_active': True,
            'last_login': None
        }
        
        result = self.collection.insert_one(user_data)
        return {'success': True, 'user_id': str(result.inserted_id)}
    
    def authenticate_user(self, username, password):
        user = self.collection.find_one({'username': username})
        if user and bcrypt.check_password_hash(user['password'], password):
            # Update last login
            self.collection.update_one(
                {'_id': user['_id']}, 
                {'$set': {'last_login': datetime.utcnow()}}
            )
            user['_id'] = str(user['_id'])
            return user
        return None
    
    def get_user_by_id(self, user_id):
        user = self.collection.find_one({'_id': user_id})
        if user:
            user['_id'] = str(user['_id'])
        return user
