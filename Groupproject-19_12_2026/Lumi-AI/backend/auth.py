"""
Lumi AI — Authentication & Shared Student Skill Profile (SQLite + stdlib scrypt).

Security notes:
- Passwords are NEVER stored in plaintext; hashed with scrypt + unique per-user salt.
- Session tokens are HMAC-SHA256 signed with an environment secret (or server-side ephemeral secret).
- Secret keys are never returned to the frontend.
"""

from __future__ import annotations

import base64
import hashlib
import hmac
import json
import os
import secrets
import sqlite3
import time
from pathlib import Path
from typing import Any, Dict, Optional

DB_PATH = Path(__file__).resolve().parent / "lumi_ai.db"
TOKEN_SECRET_FILE = Path(__file__).resolve().parent / ".session_secret"


def _get_token_secret() -> bytes:
    env_secret = os.getenv("AUTH_SECRET_KEY", "").strip()
    if env_secret:
        return env_secret.encode("utf-8")
    if TOKEN_SECRET_FILE.exists():
        return TOKEN_SECRET_FILE.read_bytes().strip()
    generated = secrets.token_hex(32)
    try:
        TOKEN_SECRET_FILE.write_text(generated, encoding="utf-8")
    except Exception:
        pass
    return generated.encode("utf-8")


TOKEN_SECRET = _get_token_secret()
TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7  # 7 days
REMEMBER_TTL_SECONDS = 60 * 60 * 24 * 30  # 30 days


def get_conn() -> sqlite3.Connection:
    conn = sqlite3.connect(str(DB_PATH))
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    with get_conn() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                full_name TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE COLLATE NOCASE,
                password_hash TEXT NOT NULL,
                password_salt TEXT NOT NULL,
                college TEXT DEFAULT '',
                experience_level TEXT DEFAULT 'Beginner',
                role_goal TEXT DEFAULT 'Full Stack & AI Engineer',
                created_at INTEGER NOT NULL
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS skill_profiles (
                user_id INTEGER PRIMARY KEY,
                profile_json TEXT NOT NULL,
                updated_at INTEGER NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS revoked_tokens (
                token_hash TEXT PRIMARY KEY,
                revoked_at INTEGER NOT NULL
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS user_state (
                user_id INTEGER PRIMARY KEY,
                state_json TEXT NOT NULL,
                updated_at INTEGER NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS activity_log (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                event_id TEXT NOT NULL,
                timestamp_ms INTEGER NOT NULL,
                date_key TEXT NOT NULL,
                kind TEXT NOT NULL,
                title TEXT NOT NULL,
                detail TEXT DEFAULT '',
                language TEXT DEFAULT '',
                score REAL,
                xp INTEGER DEFAULT 0,
                metadata_json TEXT DEFAULT '{}',
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            )
            """
        )
        conn.execute(
            "CREATE INDEX IF NOT EXISTS idx_activity_user_ts ON activity_log(user_id, timestamp_ms DESC)"
        )
        conn.commit()


def hash_password(password: str, salt: Optional[str] = None) -> tuple[str, str]:
    salt_str = salt or secrets.token_hex(16)
    derived = hashlib.scrypt(
        password.encode("utf-8"),
        salt=bytes.fromhex(salt_str),
        n=2**14,
        r=8,
        p=1,
        dklen=32,
    )
    return base64.b64encode(derived).decode("ascii"), salt_str


def verify_password(password: str, expected_hash: str, salt: str) -> bool:
    computed, _ = hash_password(password, salt)
    return hmac.compare_digest(computed, expected_hash)


def _b64url(raw: bytes) -> str:
    return base64.urlsafe_b64encode(raw).rstrip(b"=").decode("ascii")


def _b64url_decode(data: str) -> bytes:
    pad = "=" * (-len(data) % 4)
    return base64.urlsafe_b64decode(data + pad)


def create_session_token(user_id: int, email: str, remember_me: bool = False) -> str:
    exp = int(time.time()) + (REMEMBER_TTL_SECONDS if remember_me else TOKEN_TTL_SECONDS)
    payload = json.dumps({"uid": user_id, "email": email, "exp": exp, "jti": secrets.token_hex(8)}, separators=(",", ":"))
    p_b64 = _b64url(payload.encode("utf-8"))
    sig = hmac.new(TOKEN_SECRET, p_b64.encode("ascii"), hashlib.sha256).digest()
    return f"{p_b64}.{_b64url(sig)}"


def verify_session_token(token: str) -> Optional[Dict[str, Any]]:
    try:
        parts = token.split(".")
        if len(parts) != 2:
            return None
        p_b64, s_b64 = parts
        expected_sig = hmac.new(TOKEN_SECRET, p_b64.encode("ascii"), hashlib.sha256).digest()
        if not hmac.compare_digest(_b64url(expected_sig), s_b64):
            return None
        token_hash = hashlib.sha256(token.encode("utf-8")).hexdigest()
        with get_conn() as conn:
            revoked = conn.execute("SELECT 1 FROM revoked_tokens WHERE token_hash = ?", (token_hash,)).fetchone()
            if revoked:
                return None
        payload = json.loads(_b64url_decode(p_b64).decode("utf-8"))
        if int(payload.get("exp", 0)) < int(time.time()):
            return None
        return payload
    except Exception:
        return None


def revoke_session_token(token: str) -> None:
    token_hash = hashlib.sha256(token.encode("utf-8")).hexdigest()
    with get_conn() as conn:
        conn.execute(
            "INSERT OR IGNORE INTO revoked_tokens (token_hash, revoked_at) VALUES (?, ?)",
            (token_hash, int(time.time())),
        )
        conn.commit()


def public_user(row: sqlite3.Row) -> Dict[str, Any]:
    return {
        "id": str(row["id"]),
        "fullName": row["full_name"],
        "email": row["email"],
        "college": row["college"] or "",
        "experienceLevel": row["experience_level"] or "Beginner",
        "roleGoal": row["role_goal"] or "Full Stack & AI Engineer",
        "isDemo": False,
    }


def create_user(
    full_name: str,
    email: str,
    password: str,
    college: str = "",
    experience_level: str = "Beginner",
) -> Dict[str, Any]:
    pw_hash, pw_salt = hash_password(password)
    now = int(time.time())
    with get_conn() as conn:
        cur = conn.execute(
            """
            INSERT INTO users (full_name, email, password_hash, password_salt, college, experience_level, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (full_name.strip(), email.strip().lower(), pw_hash, pw_salt, college.strip(), experience_level, now),
        )
        uid = cur.lastrowid
        conn.commit()
        row = conn.execute("SELECT * FROM users WHERE id = ?", (uid,)).fetchone()
    return public_user(row)


def authenticate_user(email: str, password: str) -> Optional[Dict[str, Any]]:
    with get_conn() as conn:
        row = conn.execute("SELECT * FROM users WHERE email = ?", (email.strip().lower(),)).fetchone()
    if not row:
        return None
    if not verify_password(password, row["password_hash"], row["password_salt"]):
        return None
    return public_user(row)


def get_user_by_id(user_id: int) -> Optional[Dict[str, Any]]:
    with get_conn() as conn:
        row = conn.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
    return public_user(row) if row else None


def save_skill_profile(user_id: int, profile: Dict[str, Any]) -> None:
    with get_conn() as conn:
        conn.execute(
            """
            INSERT INTO skill_profiles (user_id, profile_json, updated_at)
            VALUES (?, ?, ?)
            ON CONFLICT(user_id) DO UPDATE SET profile_json = excluded.profile_json, updated_at = excluded.updated_at
            """,
            (user_id, json.dumps(profile), int(time.time())),
        )
        conn.commit()


def load_skill_profile(user_id: int) -> Optional[Dict[str, Any]]:
    with get_conn() as conn:
        row = conn.execute("SELECT profile_json FROM skill_profiles WHERE user_id = ?", (user_id,)).fetchone()
    if not row:
        return None
    try:
        return json.loads(row["profile_json"])
    except Exception:
        return None


def save_user_state(user_id: int, state: Dict[str, Any]) -> None:
    with get_conn() as conn:
        conn.execute(
            """
            INSERT INTO user_state (user_id, state_json, updated_at)
            VALUES (?, ?, ?)
            ON CONFLICT(user_id) DO UPDATE SET state_json = excluded.state_json, updated_at = excluded.updated_at
            """,
            (user_id, json.dumps(state), int(time.time())),
        )
        conn.commit()


def load_user_state(user_id: int) -> Optional[Dict[str, Any]]:
    with get_conn() as conn:
        row = conn.execute("SELECT state_json FROM user_state WHERE user_id = ?", (user_id,)).fetchone()
    if not row:
        return None
    try:
        return json.loads(row["state_json"])
    except Exception:
        return None


def record_activity_event(user_id: int, event: Dict[str, Any]) -> Dict[str, Any]:
    ts_ms = int(event.get("timestampMs") or int(time.time() * 1000))
    date_key = str(event.get("dateKey") or time.strftime("%Y-%m-%d", time.localtime(ts_ms / 1000)))
    event_id = str(event.get("id") or f"ev-{ts_ms}-{secrets.token_hex(4)}")
    with get_conn() as conn:
        conn.execute(
            """
            INSERT INTO activity_log
                (user_id, event_id, timestamp_ms, date_key, kind, title, detail, language, score, xp, metadata_json)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                user_id,
                event_id,
                ts_ms,
                date_key,
                str(event.get("kind") or "coding"),
                str(event.get("title") or "Activity"),
                str(event.get("detail") or ""),
                str(event.get("language") or ""),
                float(event["score"]) if event.get("score") is not None else None,
                int(event.get("xp") or 0),
                json.dumps(event.get("metadata") or {}),
            ),
        )
        conn.commit()
    return {
        "id": event_id,
        "timestampMs": ts_ms,
        "dateKey": date_key,
        "kind": str(event.get("kind") or "coding"),
        "title": str(event.get("title") or "Activity"),
        "detail": str(event.get("detail") or ""),
        "language": str(event.get("language") or ""),
        "score": float(event["score"]) if event.get("score") is not None else None,
        "xp": int(event.get("xp") or 0),
    }


def list_activity_events(user_id: int, limit: int = 500) -> list[Dict[str, Any]]:
    with get_conn() as conn:
        rows = conn.execute(
            """
            SELECT event_id, timestamp_ms, date_key, kind, title, detail, language, score, xp, metadata_json
            FROM activity_log
            WHERE user_id = ?
            ORDER BY timestamp_ms DESC
            LIMIT ?
            """,
            (user_id, limit),
        ).fetchall()
    out: list[Dict[str, Any]] = []
    for r in rows:
        try:
            meta = json.loads(r["metadata_json"] or "{}")
        except Exception:
            meta = {}
        out.append(
            {
                "id": r["event_id"],
                "timestampMs": r["timestamp_ms"],
                "dateKey": r["date_key"],
                "kind": r["kind"],
                "title": r["title"],
                "detail": r["detail"] or "",
                "language": r["language"] or "",
                "score": r["score"],
                "xp": r["xp"] or 0,
                "metadata": meta,
            }
        )
    return out


def clear_user_data(user_id: int) -> None:
    with get_conn() as conn:
        conn.execute("DELETE FROM user_state WHERE user_id = ?", (user_id,))
        conn.execute("DELETE FROM activity_log WHERE user_id = ?", (user_id,))
        conn.execute("DELETE FROM skill_profiles WHERE user_id = ?", (user_id,))
        conn.commit()
