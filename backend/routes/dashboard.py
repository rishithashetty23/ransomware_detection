from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity

dashboard_bp = Blueprint('dashboard', __name__)

@dashboard_bp.route('/stats', methods=['GET'])
@jwt_required()
def get_dashboard_stats():
    try:
        return jsonify({
            'overview': {
                'total_scans': 0,
                'threats_detected': 0,
                'clean_files': 0,
                'detection_rate': 0
            },
            'system_status': {
                'scanner_active': True,
                'last_update': '2025-09-26T12:55:00Z',
                'database_status': 'healthy'
            }
        }), 200
    
    except Exception as e:
        return jsonify({'message': 'Failed to fetch dashboard stats', 'error': str(e)}), 500
