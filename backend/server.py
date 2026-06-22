from dotenv import load_dotenv
from pathlib import Path
import os

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

from fastapi import FastAPI, APIRouter, HTTPException, Depends, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Any, Dict
import uuid
import logging
import bcrypt
import jwt
from datetime import datetime, timezone, timedelta


# --- env ---
mongo_url = os.environ["MONGO_URL"]
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ["DB_NAME"]]

JWT_SECRET = os.environ["JWT_SECRET"]
JWT_ALG = "HS256"
JWT_EXP_DAYS = int(os.environ.get("JWT_EXP_DAYS", "7"))
ADMIN_USERNAME = os.environ["ADMIN_USERNAME"]
ADMIN_PASSWORD = os.environ["ADMIN_PASSWORD"]

# --- logging ---
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger(__name__)

# --- app ---
app = FastAPI(title="TimDotCom OÜ API")
api_router = APIRouter(prefix="/api")
bearer_scheme = HTTPBearer(auto_error=False)


# ---------------- Auth helpers ----------------
def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(plain: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))
    except Exception:
        return False


def create_access_token(username: str) -> str:
    payload = {
        "sub": username,
        "role": "admin",
        "type": "access",
        "iat": datetime.now(timezone.utc),
        "exp": datetime.now(timezone.utc) + timedelta(days=JWT_EXP_DAYS),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALG)


async def get_current_admin(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(bearer_scheme),
) -> Dict[str, Any]:
    if credentials is None or not credentials.credentials:
        raise HTTPException(status_code=401, detail="Not authenticated")
    token = credentials.credentials
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALG])
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")
    if payload.get("type") != "access" or payload.get("role") != "admin":
        raise HTTPException(status_code=401, detail="Invalid token")
    admin = await db.admins.find_one({"username": payload.get("sub")}, {"_id": 0, "password_hash": 0})
    if not admin:
        raise HTTPException(status_code=401, detail="Admin not found")
    return admin


# ---------------- Models ----------------
class Lead(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    organization: Optional[str] = None
    event_name: Optional[str] = None
    country: Optional[str] = None
    email: EmailStr
    message: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class LeadCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=200)
    organization: Optional[str] = Field(None, max_length=200)
    event_name: Optional[str] = Field(None, max_length=200)
    country: Optional[str] = Field(None, max_length=100)
    email: EmailStr
    message: str = Field(..., min_length=1, max_length=5000)


class LoginPayload(BaseModel):
    username: str
    password: str


class ContentPayload(BaseModel):
    lang: str = Field(..., pattern="^(en|et)$")
    content: Dict[str, Any]


# ---------------- Routes ----------------
@api_router.get("/")
async def root():
    return {"message": "TimDotCom OÜ API", "status": "online"}


# ---- Public lead submission ----
@api_router.post("/leads", response_model=Lead, status_code=201)
async def create_lead(payload: LeadCreate):
    lead = Lead(**payload.model_dump())
    doc = lead.model_dump()
    doc["created_at"] = doc["created_at"].isoformat()
    await db.leads.insert_one(doc)
    logger.info(f"New lead from {lead.email} ({lead.organization or 'no org'})")
    return lead


# ---- Auth ----
@api_router.post("/auth/login")
async def login(payload: LoginPayload, request: Request):
    # Simple brute-force protection — 8 attempts / 15 min per IP
    ip = request.client.host if request.client else "unknown"
    identifier = f"{ip}:{payload.username.lower()}"
    fifteen_min_ago = datetime.now(timezone.utc) - timedelta(minutes=15)
    fails = await db.login_attempts.count_documents(
        {"identifier": identifier, "ts": {"$gte": fifteen_min_ago.isoformat()}, "ok": False}
    )
    if fails >= 8:
        raise HTTPException(status_code=429, detail="Too many attempts. Try again in 15 minutes.")

    admin = await db.admins.find_one({"username": payload.username})
    ok = admin is not None and verify_password(payload.password, admin.get("password_hash", ""))

    await db.login_attempts.insert_one(
        {"identifier": identifier, "ts": datetime.now(timezone.utc).isoformat(), "ok": ok}
    )
    if not ok:
        raise HTTPException(status_code=401, detail="Invalid username or password")

    token = create_access_token(admin["username"])
    return {
        "access_token": token,
        "token_type": "bearer",
        "expires_in_days": JWT_EXP_DAYS,
        "user": {"username": admin["username"], "role": admin.get("role", "admin")},
    }


@api_router.get("/auth/me")
async def me(current: Dict[str, Any] = Depends(get_current_admin)):
    return current


@api_router.post("/auth/logout")
async def logout(_: Dict[str, Any] = Depends(get_current_admin)):
    # JWT is stateless — client just drops the token.
    return {"ok": True}


# ---- Protected: leads list ----
@api_router.get("/leads", response_model=List[Lead])
async def list_leads(limit: int = 200, _: Dict[str, Any] = Depends(get_current_admin)):
    cursor = db.leads.find({}, {"_id": 0}).sort("created_at", -1).limit(min(limit, 1000))
    items = await cursor.to_list(length=limit)
    for item in items:
        if isinstance(item.get("created_at"), str):
            item["created_at"] = datetime.fromisoformat(item["created_at"])
    return items


@api_router.delete("/leads/{lead_id}")
async def delete_lead(lead_id: str, _: Dict[str, Any] = Depends(get_current_admin)):
    res = await db.leads.delete_one({"id": lead_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Lead not found")
    return {"ok": True}


# ---- Site content (CMS) ----
@api_router.get("/content")
async def get_content():
    """Public: returns content overrides for both languages, e.g.
    { "en": {...partial overrides}, "et": {...partial overrides} }
    """
    cursor = db.site_content.find({}, {"_id": 0})
    docs = await cursor.to_list(length=10)
    out: Dict[str, Any] = {}
    for d in docs:
        lang = d.get("lang")
        if lang in ("en", "et"):
            out[lang] = d.get("content", {})
    return out


@api_router.put("/content")
async def upsert_content(payload: ContentPayload, _: Dict[str, Any] = Depends(get_current_admin)):
    await db.site_content.update_one(
        {"lang": payload.lang},
        {
            "$set": {
                "lang": payload.lang,
                "content": payload.content,
                "updated_at": datetime.now(timezone.utc).isoformat(),
            }
        },
        upsert=True,
    )
    logger.info(f"Site content updated for lang={payload.lang}")
    return {"ok": True, "lang": payload.lang}


@api_router.delete("/content/{lang}")
async def reset_content(lang: str, _: Dict[str, Any] = Depends(get_current_admin)):
    if lang not in ("en", "et"):
        raise HTTPException(status_code=400, detail="Invalid lang")
    await db.site_content.delete_one({"lang": lang})
    return {"ok": True, "lang": lang}


# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def on_startup():
    # Seed admin
    existing = await db.admins.find_one({"username": ADMIN_USERNAME})
    if existing is None:
        await db.admins.insert_one(
            {
                "username": ADMIN_USERNAME,
                "password_hash": hash_password(ADMIN_PASSWORD),
                "role": "admin",
                "created_at": datetime.now(timezone.utc).isoformat(),
            }
        )
        logger.info(f"Seeded admin user: {ADMIN_USERNAME}")
    else:
        # Sync password with .env if it changed
        if not verify_password(ADMIN_PASSWORD, existing.get("password_hash", "")):
            await db.admins.update_one(
                {"username": ADMIN_USERNAME},
                {"$set": {"password_hash": hash_password(ADMIN_PASSWORD)}},
            )
            logger.info(f"Updated admin password for: {ADMIN_USERNAME}")

    # Indexes
    await db.admins.create_index("username", unique=True)
    await db.site_content.create_index("lang", unique=True)
    await db.leads.create_index("created_at")


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
