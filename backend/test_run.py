import urllib.request
import urllib.parse
import json

base_url = 'http://127.0.0.1:8000/api'
results = {}

def req(path, data=None, form=False, token=None):
    url = base_url + path
    try:
        r = urllib.request.Request(url)
        if token:
            r.add_header('Authorization', f'Bearer {token}')
        if data is not None:
            if form:
                r.data = urllib.parse.urlencode(data).encode()
                r.add_header('Content-Type', 'application/x-www-form-urlencoded')
            else:
                r.data = json.dumps(data).encode()
                r.add_header('Content-Type', 'application/json')
        resp = urllib.request.urlopen(r)
        results[path] = {"status": resp.status, "data": json.loads(resp.read())}
        return results[path]["data"]
    except Exception as e:
        status = getattr(e, 'code', str(e))
        body = getattr(e, 'read', lambda: b'')().decode()
        results[path] = {"status": status, "error": body}
        return None

req("/health")
req("/cameras")
req("/rules")
req("/alerts")

req("/auth/register", {"name":"T", "email":"x@x.com", "password":"p"})
token_data = req("/auth/login", {"username":"x@x.com", "password":"p", "grant_type":"password"}, form=True)

if token_data and "access_token" in token_data:
    req("/auth/me", token=token_data["access_token"])

with open("test_results.json", "w") as f:
    json.dump(results, f, indent=2)
