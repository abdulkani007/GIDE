import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
import pickle

# Generate synthetic training data
np.random.seed(42)

cities = ['Mumbai', 'Bangalore', 'Delhi', 'Chennai', 'Kolkata', 'Hyderabad', 'Pune']
zones = ['North', 'South', 'East', 'West', 'Central']

data = []
for _ in range(1000):
    city = np.random.choice(cities)
    zone = np.random.choice(zones)
    avg_income = np.random.randint(300, 1500)
    
    # City risk scores
    city_risk = {'Mumbai': 75, 'Bangalore': 45, 'Delhi': 60, 'Chennai': 55,
                 'Kolkata': 70, 'Hyderabad': 50, 'Pune': 40}
    
    zone_risk = {'North': 50, 'South': 45, 'East': 55, 'West': 60, 'Central': 40}
    
    city_score = city_risk[city]
    zone_score = zone_risk[zone]
    income_factor = min(avg_income / 1000, 1.0)
    
    # Calculate risk score with some noise
    risk_score = (city_score * 0.5 + zone_score * 0.3 + income_factor * 20) + np.random.normal(0, 5)
    risk_score = max(0, min(100, risk_score))
    
    data.append([city_score, zone_score, income_factor, avg_income, risk_score])

df = pd.DataFrame(data, columns=['city_score', 'zone_score', 'income_factor', 'avg_income', 'risk_score'])

# Train model
X = df[['city_score', 'zone_score', 'income_factor', 'avg_income']]
y = df['risk_score']

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

model = RandomForestRegressor(n_estimators=100, random_state=42)
model.fit(X_train, y_train)

score = model.score(X_test, y_test)
print(f'Model R² Score: {score:.4f}')

# Save model
with open('models/risk_model.pkl', 'wb') as f:
    pickle.dump(model, f)

print('Model saved successfully!')
