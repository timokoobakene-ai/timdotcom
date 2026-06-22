"""Backend API tests for TimDotCom OÜ landing site."""
import os
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://rally-pro-hub.preview.emergentagent.com").rstrip("/")
API = f"{BASE_URL}/api"


@pytest.fixture
def client():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


# ---------- Root ----------
class TestRoot:
    def test_root(self, client):
        r = client.get(f"{API}/")
        assert r.status_code == 200
        data = r.json()
        assert data.get("status") == "online"
        assert "message" in data


# ---------- Leads ----------
class TestLeads:
    def test_create_lead_valid(self, client):
        payload = {
            "name": "TEST_John Doe",
            "organization": "Test Rally Club",
            "event_name": "TEST Rally 2026",
            "country": "Estonia",
            "email": "test_john@example.com",
            "message": "We would like a consultation for our rally event.",
        }
        r = client.post(f"{API}/leads", json=payload)
        assert r.status_code == 201, r.text
        data = r.json()
        assert "id" in data and isinstance(data["id"], str) and len(data["id"]) > 0
        assert "created_at" in data
        assert data["name"] == payload["name"]
        assert data["email"] == payload["email"]
        assert data["message"] == payload["message"]
        assert data["organization"] == payload["organization"]
        assert data["event_name"] == payload["event_name"]
        assert data["country"] == payload["country"]
        # Verify persistence
        r2 = client.get(f"{API}/leads")
        assert r2.status_code == 200
        ids = [item["id"] for item in r2.json()]
        assert data["id"] in ids

    def test_create_lead_minimal_required(self, client):
        payload = {
            "name": "TEST_Minimal",
            "email": "test_min@example.com",
            "message": "Minimal valid payload",
        }
        r = client.post(f"{API}/leads", json=payload)
        assert r.status_code == 201, r.text
        body = r.json()
        assert body["organization"] is None
        assert body["event_name"] is None
        assert body["country"] is None

    def test_create_lead_missing_name(self, client):
        r = client.post(f"{API}/leads", json={"email": "x@example.com", "message": "hi"})
        assert r.status_code == 422

    def test_create_lead_missing_email(self, client):
        r = client.post(f"{API}/leads", json={"name": "TEST_N", "message": "hi"})
        assert r.status_code == 422

    def test_create_lead_missing_message(self, client):
        r = client.post(f"{API}/leads", json={"name": "TEST_N", "email": "x@example.com"})
        assert r.status_code == 422

    def test_create_lead_invalid_email(self, client):
        r = client.post(f"{API}/leads", json={
            "name": "TEST_N", "email": "not-an-email", "message": "hi"
        })
        assert r.status_code == 422

    def test_list_leads_sorted_desc(self, client):
        # Create two leads sequentially
        p1 = {"name": "TEST_first", "email": "first@example.com", "message": "first"}
        p2 = {"name": "TEST_second", "email": "second@example.com", "message": "second"}
        r1 = client.post(f"{API}/leads", json=p1)
        r2 = client.post(f"{API}/leads", json=p2)
        assert r1.status_code == 201 and r2.status_code == 201
        listing = client.get(f"{API}/leads").json()
        assert isinstance(listing, list)
        assert len(listing) >= 2
        # most recent first
        ids = [x["id"] for x in listing]
        assert ids.index(r2.json()["id"]) < ids.index(r1.json()["id"])

    def test_list_leads_no_mongo_id_leak(self, client):
        listing = client.get(f"{API}/leads").json()
        for item in listing:
            assert "_id" not in item
