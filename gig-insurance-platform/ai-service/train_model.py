import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import r2_score
import pickle, os

np.random.seed(42)

CITY_RISK = {'Mumbai': 75, 'Bangalore': 45, 'Delhi': 60, 'Chennai': 55,
             'Kolkata': 70, 'Hyderabad': 50, 'Pune': 40}
ZONE_RISK = {'North': 50, 'South': 45, 'East': 55, 'West': 60, 'Central': 40}

cities = list(CITY_RISK.keys())
zones = list(ZONE_RISK.keys())

rows = []
for _ in range(2000):
    city = np.random.choice(cities)
    zone = np.random.choice(zones)
    income = np.random.randint(300, 1500)
    rainfall = np.random.uniform(0, 150)
    aqi = np.random.uniform(50, 500)
    flood_risk = np.random.choice([0, 1], p=[0.85, 0.15])

    cs = CITY_RISK[city]
    zs = ZONE_RISK[zone]
    inc_f = min(income / 1000, 2.0)
    rf = min(rainfall / 100, 1.0)
    aqif = min(aqi / 500, 1.0)

    risk = cs * 0.35 + zs * 0.25 + inc_f * 10 + rf * 15 + aqif * 10 + flood_risk * 5
    risk = max(0, min(100, risk + np.random.normal(0, 3)))

    rows.append([cs, zs, inc_f, income, rf, aqif, float(flood_risk), risk])

df = pd.DataFrame(rows, columns=['city_score','zone_score','income_factor','avg_income',
                                  'rain_factor','aqi_factor','flood_risk','risk_score'])

X = df.drop('risk_score', axis=1)
y = df['risk_score']
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

model = RandomForestRegressor(n_estimators=150, max_depth=8, random_state=42)
model.fit(X_train, y_train)

print(f'R² Score: {r2_score(y_test, model.predict(X_test)):.4f}')

os.makedirs('models', exist_ok=True)
with open('models/risk_model.pkl', 'wb') as f:
    pickle.dump(model, f)

# Save sample dataset
df.to_csv('data/sample_dataset.csv', index=False)
print('✅ Model and dataset saved.')
