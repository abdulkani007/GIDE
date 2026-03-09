from flask import Flask, request, jsonify
from flask_cors import CORS
import pickle
import numpy as np
import os

app = Flask(__name__)
CORS(app)

# Load trained model
MODEL_PATH = 'models/risk_model.pkl'
model = None

if os.path.exists(MODEL_PATH):
    with open(MODEL_PATH, 'rb') as f:
        model = pickle.load(f)

@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'OK', 'model_loaded': model is not None})

@app.route('/calculate-risk', methods=['POST'])
def calculate_risk():
    try:
        data = request.json
        city = data.get('city', '')
        working_zone = data.get('workingZone', '')
        avg_income = data.get('averageDailyIncome', 500)
        
        # Feature engineering
        features = extract_features(city, working_zone, avg_income)
        
        if model:
            risk_score = model.predict([features])[0]
        else:
            # Fallback calculation
            risk_score = calculate_risk_fallback(city, working_zone, avg_income)
        
        risk_score = max(0, min(100, risk_score))
        
        return jsonify({
            'riskScore': float(risk_score),
            'city': city,
            'workingZone': working_zone
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

def extract_features(city, working_zone, avg_income):
    # City risk mapping
    city_risk = {
        'Mumbai': 75, 'Bangalore': 45, 'Delhi': 60, 'Chennai': 55,
        'Kolkata': 70, 'Hyderabad': 50, 'Pune': 40
    }
    
    # Zone risk mapping
    zone_risk = {
        'North': 50, 'South': 45, 'East': 55, 'West': 60, 'Central': 40
    }
    
    city_score = city_risk.get(city, 50)
    zone_score = zone_risk.get(working_zone, 50)
    income_factor = min(avg_income / 1000, 1.0)
    
    return [city_score, zone_score, income_factor, avg_income]

def calculate_risk_fallback(city, working_zone, avg_income):
    features = extract_features(city, working_zone, avg_income)
    base_risk = (features[0] * 0.5 + features[1] * 0.3 + features[2] * 20)
    return base_risk

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5001, debug=True)
