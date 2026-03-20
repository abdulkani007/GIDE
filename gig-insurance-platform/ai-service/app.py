from flask import Flask, request, jsonify
from flask_cors import CORS
import pickle, numpy as np, os

app = Flask(__name__)
CORS(app)

MODEL_PATH = 'models/risk_model.pkl'
model = None
if os.path.exists(MODEL_PATH):
    with open(MODEL_PATH, 'rb') as f:
        model = pickle.load(f)

CITY_RISK = {'Mumbai': 75, 'Bangalore': 45, 'Delhi': 60, 'Chennai': 55,
             'Kolkata': 70, 'Hyderabad': 50, 'Pune': 40}
ZONE_RISK = {'North': 50, 'South': 45, 'East': 55, 'West': 60, 'Central': 40}

def extract_features(city, zone, income, rainfall=0, aqi=0, flood_risk=0):
    city_score = CITY_RISK.get(city, 50)
    zone_score = ZONE_RISK.get(zone, 50)
    income_factor = min(income / 1000, 2.0)
    rain_factor = min(rainfall / 100, 1.0)
    aqi_factor = min(aqi / 500, 1.0)
    return [city_score, zone_score, income_factor, income, rain_factor, aqi_factor, float(flood_risk)]

@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'OK', 'model_loaded': model is not None})

@app.route('/calculate-risk', methods=['POST'])
def calculate_risk():
    try:
        d = request.json
        city = d.get('city', '')
        zone = d.get('workingZone', '')
        income = float(d.get('averageDailyIncome', 500))
        rainfall = float(d.get('rainfall', 0))
        aqi = float(d.get('aqi', 0))
        flood_risk = float(d.get('floodRisk', 0))

        features = extract_features(city, zone, income, rainfall, aqi, flood_risk)

        if model:
            risk_score = float(model.predict([features])[0])
        else:
            cs, zs, inc_f, _, rf, aqif, fl = features
            risk_score = cs * 0.35 + zs * 0.25 + inc_f * 10 + rf * 15 + aqif * 10 + fl * 5

        risk_score = round(max(0, min(100, risk_score)), 2)
        weekly_premium = round(30 + (risk_score / 100) * 20)

        return jsonify({
            'riskScore': risk_score,
            'weeklyPremium': weekly_premium,
            'riskLevel': 'HIGH' if risk_score > 65 else 'MEDIUM' if risk_score > 40 else 'LOW',
            'city': city,
            'workingZone': zone
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/batch-risk', methods=['POST'])
def batch_risk():
    """Calculate risk for multiple workers at once."""
    try:
        workers = request.json.get('workers', [])
        results = []
        for w in workers:
            features = extract_features(
                w.get('city', ''), w.get('workingZone', ''),
                float(w.get('averageDailyIncome', 500))
            )
            score = float(model.predict([features])[0]) if model else (features[0] * 0.5 + features[1] * 0.3)
            score = round(max(0, min(100, score)), 2)
            results.append({'workerId': w.get('workerId'), 'riskScore': score})
        return jsonify({'results': results})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5001, debug=False)
