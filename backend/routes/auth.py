from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from models.user import User

auth_bp = Blueprint('auth', __name__)
user_model = User()

@auth_bp.route('/login', methods=['POST'])
def login():
    try:
        data = request.get_json()
        username = data.get('username')
        password = data.get('password')
        
        if not username or not password:
            return jsonify({'message': 'Username and password are required'}), 400
        
        user = user_model.authenticate_user(username, password)
        if user:
            access_token = create_access_token(
                identity=user['_id'],
                additional_claims={
                    'username': user['username'],
                    'role': user['role']
                }
            )
            
            return jsonify({
                'access_token': access_token,
                'user': {
                    'id': user['_id'],
                    'username': user['username'],
                    'email': user['email'],
                    'role': user['role']
                }
            }), 200
        else:
            return jsonify({'message': 'Invalid credentials'}), 401
    
    except Exception as e:
        return jsonify({'message': 'Login failed', 'error': str(e)}), 500

@auth_bp.route('/register', methods=['POST'])
def register():
    try:
        data = request.get_json()
        username = data.get('username')
        email = data.get('email')
        password = data.get('password')
        
        if not all([username, email, password]):
            return jsonify({'message': 'All fields are required'}), 400
        
        result = user_model.create_user(username, email, password)
        
        if result['success']:
            return jsonify({'message': 'User created successfully'}), 201
        else:
            return jsonify({'message': result['message']}), 400
    
    except Exception as e:
        return jsonify({'message': 'Registration failed', 'error': str(e)}), 500
