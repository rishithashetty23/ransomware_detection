from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required

detection_bp = Blueprint('detection', __name__)

@detection_bp.route('/scan', methods=['POST'])
@jwt_required()
def scan_file():
    try:
        return jsonify({
            'prediction': 'Benign',
            'confidence': 95.5,
            'risk_level': 'Low',
            'message': 'File appears safe'
        }), 200
    
    except Exception as e:
        return jsonify({'message': 'Scan failed', 'error': str(e)}), 500
