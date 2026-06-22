"""Backend API tests for TimDotCom OÜ — auth + leads + content (iteration 2)."""
import os
import time
import pytest
import requests

# Load REACT_APP_BACKEND_URL from frontend/.env if not exported
if "REACT_APP_BACKEND_URL" not in os.environ:
    try:
        from pathlib import Path
        env_path = Path("/app/frontend/.env")
        for line in env_path.read_text().splitlines():
            if line.startswith("REACT_APP_BACKEND_URL="):
                os.environ["REACT_APP_BACKEND_URL"] = line.split("=", 1)[1].strip()
                break
    except Exception:
        pass

BASE_URL = os.environ["REACT_APP_BACKEND_URL"].rstrip("/")
API = f"{BASE_URL}/api"

ADMIN_USERNAME = "admin"
ADMIN_PASSWORD = "AudiRS666!"


# ---------------- Fixtures ----------------
@pytest.fixture(scope="module")
def client():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


@pytest.fixture(scope="module")
def admin_token(client):
    r = client.post(f"{API}/auth/login", json={"username": ADMIN_USERNAME, "password": ADMIN_PASSWORD})
    assert r.status_code == 200, f"Admin login failed: {r.status_code} {r.text}"
    return r.json()["access_token"]


@pytest.fixture(scope="module")
def auth_headers(admin_token):
    return {"Authorization": f"Bearer {admin_token}", "Content-Type": "application/json"}


# ---------------- Root ----------------
class TestRoot:
    def test_root(self, client):
        r = client.get(f"{API}/")
        assert r.status_code == 200
        assert r.json().get("status") == "online"


# ---------------- Auth ----------------
class TestAuth:
    def test_login_success(self, client):
        r = client.post(f"{API}/auth/login", json={"username": ADMIN_USERNAME, "password": ADMIN_PASSWORD})
        assert r.status_code == 200
        data = r.json()
        assert "access_token" in data and isinstance(data["access_token"], str) and len(data["access_token"]) > 0
        assert data["token_type"] == "bearer"
        assert data["user"]["username"] == "admin"
        assert data["user"]["role"] == "admin"

    def test_login_wrong_password(self, client):
        # Use unique username variant per attempt to avoid brute-force bucket
        r = client.post(f"{API}/auth/login", json={"username": ADMIN_USERNAME, "password": "WrongPass123!"})
        assert r.status_code == 401

    def test_login_nonexistent_user(self, client):
        unique = f"nouser_{int(time.time())}"
        r = client.post(f"{API}/auth/login", json={"username": unique, "password": "whatever"})
        assert r.status_code == 401

    def test_me_without_token(self, client):
        r = client.get(f"{API}/auth/me")
        assert r.status_code == 401

    def test_me_with_valid_token(self, client, auth_headers):
        r = client.get(f"{API}/auth/me", headers=auth_headers)
        assert r.status_code == 200
        data = r.json()
        assert data["username"] == "admin"
        assert data["role"] == "admin"
        # _id must not leak
        assert "_id" not in data
        assert "password_hash" not in data

    def test_me_with_invalid_token(self, client):
        r = client.get(f"{API}/auth/me", headers={"Authorization": "Bearer invalid.jwt.token"})
        assert r.status_code == 401


# ---------------- Leads ----------------
class TestLeads:
    def test_create_lead_public(self, client):
        payload = {
            "name": "TEST_Auth_Lead",
            "organization": "Test Org",
            "event_name": "TEST Rally",
            "country": "Estonia",
            "email": "test_authlead@example.com",
            "message": "Public lead creation should not require auth.",
        }
        r = client.post(f"{API}/leads", json=payload)
        assert r.status_code == 201, r.text
        data = r.json()
        assert data["email"] == payload["email"]
        assert "id" in data
        # Store id on class for next tests
        TestLeads._created_id = data["id"]

    def test_list_leads_requires_auth(self, client):
        r = client.get(f"{API}/leads")
        assert r.status_code == 401

    def test_list_leads_with_admin(self, client, auth_headers):
        r = client.get(f"{API}/leads", headers=auth_headers)
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, list)
        # The lead we just created must be present
        ids = [x["id"] for x in data]
        assert TestLeads._created_id in ids
        for item in data:
            assert "_id" not in item

    def test_delete_lead_requires_auth(self, client):
        r = client.delete(f"{API}/leads/{TestLeads._created_id}")
        assert r.status_code == 401

    def test_delete_lead_with_admin(self, client, auth_headers):
        r = client.delete(f"{API}/leads/{TestLeads._created_id}", headers=auth_headers)
        assert r.status_code == 200
        # Verify gone
        r2 = client.get(f"{API}/leads", headers=auth_headers)
        ids = [x["id"] for x in r2.json()]
        assert TestLeads._created_id not in ids


# ---------------- Content ----------------
class TestContent:
    def test_get_content_public(self, client):
        r = client.get(f"{API}/content")
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, dict)
        for k in data.keys():
            assert k in ("en", "et")

    def test_put_content_requires_auth(self, client):
        r = client.put(f"{API}/content", json={"lang": "et", "content": {"hero": {"title": "X"}}})
        assert r.status_code == 401

    def test_put_content_invalid_lang(self, client, auth_headers):
        r = client.put(f"{API}/content", json={"lang": "fr", "content": {"hero": {"title": "X"}}}, headers=auth_headers)
        assert r.status_code == 422

    def test_put_content_upsert_and_persist(self, client, auth_headers):
        marker = f"TEST_HERO_{int(time.time())}"
        r = client.put(
            f"{API}/content",
            json={"lang": "et", "content": {"hero": {"title": marker}}},
            headers=auth_headers,
        )
        assert r.status_code == 200, r.text
        body = r.json()
        assert body.get("ok") is True
        assert body.get("lang") == "et"

        # Verify it shows up in public GET
        r2 = client.get(f"{API}/content")
        assert r2.status_code == 200
        data = r2.json()
        assert "et" in data
        assert data["et"]["hero"]["title"] == marker

    def test_delete_content_requires_auth(self, client):
        r = client.delete(f"{API}/content/et")
        assert r.status_code == 401

    def test_delete_content_resets(self, client, auth_headers):
        # Ensure something exists first
        client.put(
            f"{API}/content",
            json={"lang": "et", "content": {"hero": {"title": "TEMP"}}},
            headers=auth_headers,
        )
        r = client.delete(f"{API}/content/et", headers=auth_headers)
        assert r.status_code == 200
        assert r.json().get("ok") is True
        # Verify removed
        r2 = client.get(f"{API}/content")
        assert "et" not in r2.json() or r2.json().get("et") in ({}, None)
