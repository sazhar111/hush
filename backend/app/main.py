import os

from fastapi import Depends, FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from .embeddings import get_embedder
from .repo import MemoryRepo, PgRepo
from .service import NotFound, RateLimited, Service

dsn = os.getenv("DATABASE_URL")
svc = Service(PgRepo(dsn) if dsn else MemoryRepo(), get_embedder())

app = FastAPI(title="Hush API")
# The app is a WebView/file:// page (origin "null"), and auth is a bearer token, not cookies -> "*" is fine.
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])


def current_user(authorization: str = Header(default="")) -> str:
    if not authorization.startswith("Bearer ") or len(authorization) < 20:
        raise HTTPException(401, "missing token")
    return Service.uid_from_token(authorization[7:])


class ThoughtIn(BaseModel):
    text: str = Field(min_length=1, max_length=1000)


def _guard(fn, *a):
    try:
        return fn(*a)
    except NotFound:
        raise HTTPException(404, "not found")
    except RateLimited:
        raise HTTPException(429, "slow down")


@app.get("/health")
def health(): return {"ok": True, "storage": "postgres" if dsn else "memory"}


@app.post("/v1/anon")
def anon(): return {"token": svc.new_anonymous_user()}


@app.post("/v1/thoughts")
def post_thought(body: ThoughtIn, uid: str = Depends(current_user)):
    return _guard(svc.post_thought, uid, body.text)


@app.get("/v1/river")
def river(limit: int = 7, uid: str = Depends(current_user)):
    return {"thoughts": svc.river(uid, limit)}


@app.post("/v1/thoughts/{tid}/metoo")
def metoo(tid: str, uid: str = Depends(current_user)): return _guard(svc.metoo, uid, tid)


@app.post("/v1/thoughts/{tid}/report")
def report(tid: str, uid: str = Depends(current_user)): return _guard(svc.report, uid, tid)


@app.delete("/v1/thoughts/{tid}")
def delete(tid: str, uid: str = Depends(current_user)): return _guard(svc.delete, uid, tid)
