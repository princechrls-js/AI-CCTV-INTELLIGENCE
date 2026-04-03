import urllib.request
import urllib.parse
import json
import random
import sys

base_url = 'http://127.0.0.1:8000/api'
TOKEN = None

print("="*60)
print("🚀 RUNNING COMPREHENSIVE API INTEGRATION TEST")
print("="*60)

def req(method, path, data=None, form=False, use_token=True):
    url = base_url + path
    try:
        r = urllib.request.Request(url, method=method)
        if use_token and TOKEN:
            r.add_header('Authorization', f'Bearer {TOKEN}')
        
        if data is not None:
            if form:
                r.data = urllib.parse.urlencode(data).encode()
                r.add_header('Content-Type', 'application/x-www-form-urlencoded')
            else:
                r.data = json.dumps(data).encode()
                r.add_header('Content-Type', 'application/json')
                
        resp = urllib.request.urlopen(r)
        print(f"✅ [{method}] {path:<20} -> Status: {resp.status}")
        content = resp.read()
        return json.loads(content) if content else {}
    except Exception as e:
        status = getattr(e, 'code', 'Error')
        body = getattr(e, 'read', lambda: b'')().decode()
        print(f"❌ [{method}] {path:<20} -> Status: {status} | Error: {body}")
        sys.exit(1)

# 1. Health Target
print("\n--- 🏥 Health Check ---")
req('GET', '/health', use_token=False)

# 2. Authentication Target
print("\n--- 🔐 Authentication ---")
rand = random.randint(1000, 9999)
email = f"user_{rand}@example.com"
req('POST', '/auth/register', data={"name": "Test User", "email": email, "password": "password123"}, use_token=False)

token_response = req('POST', '/auth/login', data={"username": email, "password": "password123", "grant_type": "password"}, form=True, use_token=False)
if token_response and "access_token" in token_response:
    TOKEN = token_response["access_token"]
    req('GET', '/auth/me')

# 3. Operations Target (Cameras)
print("\n--- 🎥 Cameras CRUD ---")
camera_data = {
    "name": f"Camera_{rand}",
    "location": "Lobby",
    "rtsp_url": "rtsp://localhost:8554/test"
}
created_camera = req('POST', '/cameras', data=camera_data)
cam_id = created_camera["id"]
req('GET', '/cameras')
req('PUT', f'/cameras/{cam_id}', data={"status": "online"})

# 4. Operations Target (Rules & Alerts)
print("\n--- 📐 Rules & Alerts CRUD ---")
rule_data = {
    "name": f"Rule_{rand}",
    "rule_type": "intrusion",
    "config_json": {"polygon": [[0,0], [10,10]]},
    "severity": "high",
    "camera_id": cam_id
}
created_rule = req('POST', '/rules', data=rule_data)
rule_id = created_rule["id"]

req('GET', '/rules')
req('PUT', f'/rules/{rule_id}', data={"severity": "critical"})
req('GET', '/alerts')

# 5. Cleanup
print("\n--- 🧹 Cleanup Teardown ---")
req('DELETE', f'/rules/{rule_id}')
req('DELETE', f'/cameras/{cam_id}')

print("\n" + "="*60)
print("✅ ALL TESTS PASSED SUCCESFULLY")
print("="*60)
