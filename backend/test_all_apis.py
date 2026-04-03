import urllib.request
import urllib.parse
import json
import random
import time

base_url = 'http://127.0.0.1:8000/api'
TOKEN = None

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
        print(f"[OK] {method} {path} -> {resp.status}")
        content = resp.read()
        return json.loads(content) if content else {}
    except Exception as e:
        status = getattr(e, 'code', 'Error')
        body = getattr(e, 'read', lambda: b'')().decode()
        print(f"[ERROR] {method} {path} -> {status} - {body}")
        return None

print("=== RUNNING COMPREHENSIVE API CHECK ===")

# 1. Health
req('GET', '/health', use_token=False)

# 2. Auth (Register & Login)
rand = random.randint(1000, 9999)
email = f"test_user_{rand}@example.com"
req('POST', '/auth/register', data={"name": "Test User", "email": email, "password": "password123"}, use_token=False)
token_response = req('POST', '/auth/login', data={"username": email, "password": "password123", "grant_type": "password"}, form=True, use_token=False)

if token_response and "access_token" in token_response:
    TOKEN = token_response["access_token"]
    req('GET', '/auth/me')
else:
    print("Failed to authenticate. Stopping tests.")
    exit(1)

# 3. Cameras CRUD
camera_data = {
    "name": "Front Door Camera",
    "location": "Entrance",
    "rtsp_url": "rtsp://localhost:8554/stream1"
}
created_camera = req('POST', '/cameras', data=camera_data)
if created_camera and "id" in created_camera:
    cam_id = created_camera["id"]
    
    # GET Cameras
    req('GET', '/cameras')
    
    # PUT Camera
    req('PUT', f'/cameras/{cam_id}', data={"status": "online"})
    
    # 4. Rules CRUD
    rule_data = {
        "name": "Intrusion Detection",
        "rule_type": "intrusion",
        "config_json": {"points": [[0,0], [10,10]]},
        "severity": "high",
        "camera_id": cam_id
    }
    created_rule = req('POST', '/rules', data=rule_data)
    if created_rule and "id" in created_rule:
        rule_id = created_rule["id"]
        
        # GET Rules
        req('GET', '/rules')
        
        # PUT Rule
        req('PUT', f'/rules/{rule_id}', data={"severity": "critical"})
        
        # GET Alerts (we just fetch list)
        req('GET', '/alerts')
        
        # DELETE Rule
        req('DELETE', f'/rules/{rule_id}')
    
    # DELETE Camera
    req('DELETE', f'/cameras/{cam_id}')

print("=== CHECK COMPLETE ===")
