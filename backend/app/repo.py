"""Storage. MemoryRepo (tests / quick local run) and PgRepo (Postgres + pgvector) share one interface."""
import random
import threading
import uuid
from dataclasses import dataclass, field

import numpy as np

HIDE_AFTER_REPORTS = 3


@dataclass
class Thought:
    id: str
    user_id: str
    text: str
    emb: np.ndarray
    status: str                      # visible | private | hidden
    metoo: set = field(default_factory=set)
    reports: set = field(default_factory=set)


class MemoryRepo:
    def __init__(self):
        self.users, self.thoughts, self.lock = set(), {}, threading.Lock()

    def ensure_user(self, uid): self.users.add(uid)

    def add_thought(self, uid, text, emb, status):
        t = Thought(uuid.uuid4().hex[:12], uid, text, emb, status)
        with self.lock:
            self.thoughts[t.id] = t
        return t

    def get(self, tid): return self.thoughts.get(tid)

    def river(self, uid, limit):
        pool = [t for t in self.thoughts.values() if t.status == "visible" and t.user_id != uid]
        random.shuffle(pool)
        return pool[:limit]

    def similar(self, emb, uid, limit, min_score):
        out = []
        for t in self.thoughts.values():
            if t.status != "visible" or t.user_id == uid:
                continue
            s = float(np.dot(emb, t.emb))
            if s >= min_score:
                out.append((s, t))
        out.sort(key=lambda x: -x[0])
        return [t for _, t in out[:limit]]

    def add_metoo(self, tid, uid):
        t = self.thoughts.get(tid)
        if not t or t.status != "visible" or t.user_id == uid or uid in t.metoo:
            return False
        t.metoo.add(uid)
        return True

    def metoo_count(self, tid): return len(self.thoughts[tid].metoo)

    def add_report(self, tid, uid):
        t = self.thoughts.get(tid)
        if not t or t.user_id == uid:
            return None
        t.reports.add(uid)
        if len(t.reports) >= HIDE_AFTER_REPORTS:
            t.status = "hidden"
        return len(t.reports)

    def delete_own(self, tid, uid):
        t = self.thoughts.get(tid)
        if t and t.user_id == uid:
            del self.thoughts[tid]
            return True
        return False


def _vec(emb): return "[" + ",".join(f"{x:.6f}" for x in emb) + "]"


class PgRepo:
    """psycopg3 + pgvector. Needs the schema in schema.sql."""

    def __init__(self, dsn):
        from psycopg_pool import ConnectionPool
        self.pool = ConnectionPool(dsn, min_size=1, max_size=5, open=True)

    def _q(self, sql, args=(), one=False, many=False):
        with self.pool.connection() as c:
            cur = c.execute(sql, args)
            if one: return cur.fetchone()
            if many: return cur.fetchall()

    def ensure_user(self, uid):
        self._q("INSERT INTO users(id) VALUES (%s) ON CONFLICT DO NOTHING", (uid,))

    def add_thought(self, uid, text, emb, status):
        tid = uuid.uuid4().hex[:12]
        self._q("INSERT INTO thoughts(id,user_id,text,embedding,status) VALUES (%s,%s,%s,%s::vector,%s)",
                (tid, uid, text, _vec(emb), status))
        return Thought(tid, uid, text, emb, status)

    def _row(self, r):
        return Thought(r[0], r[1], r[2], np.zeros(0), r[3]) if r else None

    def get(self, tid):
        return self._row(self._q("SELECT id,user_id,text,status FROM thoughts WHERE id=%s", (tid,), one=True))

    def river(self, uid, limit):
        rows = self._q("SELECT id,user_id,text,status FROM thoughts WHERE status='visible' AND user_id<>%s "
                       "ORDER BY random() LIMIT %s", (uid, limit), many=True)
        return [self._row(r) for r in rows]

    def similar(self, emb, uid, limit, min_score):
        rows = self._q("SELECT id,user_id,text,status FROM thoughts WHERE status='visible' AND user_id<>%s "
                       "AND 1-(embedding <=> %s::vector) >= %s ORDER BY embedding <=> %s::vector LIMIT %s",
                       (uid, _vec(emb), min_score, _vec(emb), limit), many=True)
        return [self._row(r) for r in rows]

    def add_metoo(self, tid, uid):
        r = self._q("INSERT INTO metoo(thought_id,user_id) SELECT id,%s FROM thoughts "
                    "WHERE id=%s AND status='visible' AND user_id<>%s ON CONFLICT DO NOTHING RETURNING 1",
                    (uid, tid, uid), one=True)
        return r is not None

    def metoo_count(self, tid):
        return self._q("SELECT count(*) FROM metoo WHERE thought_id=%s", (tid,), one=True)[0]

    def add_report(self, tid, uid):
        if not self._q("SELECT 1 FROM thoughts WHERE id=%s AND user_id<>%s", (tid, uid), one=True):
            return None
        self._q("INSERT INTO reports(thought_id,user_id) VALUES (%s,%s) ON CONFLICT DO NOTHING", (tid, uid))
        n = self._q("SELECT count(*) FROM reports WHERE thought_id=%s", (tid,), one=True)[0]
        if n >= HIDE_AFTER_REPORTS:
            self._q("UPDATE thoughts SET status='hidden' WHERE id=%s", (tid,))
        return n

    def delete_own(self, tid, uid):
        r = self._q("DELETE FROM thoughts WHERE id=%s AND user_id=%s RETURNING 1", (tid, uid), one=True)
        return r is not None
