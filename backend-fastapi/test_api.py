import requests

BASE = 'http://localhost:8000'

print('health', requests.get(f'{BASE}/health').status_code, requests.get(f'{BASE}/health').json())

resp = requests.get(f'{BASE}/api/cars')
print('cars', resp.status_code)
try:
    print(resp.json())
except Exception as e:
    print('cars json parse error', e, repr(resp.text))
