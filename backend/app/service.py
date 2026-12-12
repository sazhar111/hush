"""All the rules live here (no web framework), so they are unit-testable."""
import hashlib
import secrets
import time
from collections import defaultdict, deque

from . import moderation

POSTS_PER_HOUR = 30


class RateLimited(Exception): ...
class NotFound(Exception): ...


class Service:
    def __init__(self, repo, embedder):
        self.repo, self.emb = repo, embedder
        self._posts = defaultdict(deque)

    @staticmethod
    def uid_from_token(token: str) -> str:
        return hashlib.sha256(token.encode()).hexdigest()

    def new_anonymous_user(self) -> str:
        token = secrets.token_urlsafe(32)
        self.repo.ensure_user(self.uid_from_token(token))
        return token

    def _limit(self, uid):
        q, now = self._posts[uid], time.time()
        while q and now - q[0] > 3600:
            q.popleft()
        if len(q) >= POSTS_PER_HOUR:
            raise RateLimited()
        q.append(now)

    def post_thought(self, uid, text):
        self.repo.ensure_user(uid)
        self._limit(uid)
        text = " ".join(text.split())
        v = moderation.check(text)
        if v.status == "rejected":
            return {"status": "rejected", "reason": v.reason}
        emb = self.emb.encode(text)
        if v.status == "private":
            t = self.repo.add_thought(uid, text, emb, "private")
            return {"status": "private", "id": t.id, "support": v.support}
        t = self.repo.add_thought(uid, text, emb, "visible")
        sim = self.repo.similar(emb, uid, 5, self.emb.min_score)
        return {"status": "shared", "id": t.id, "similar": [self._view(s, uid) for s in sim]}

    def _view(self, t, uid):
        return {"id": t.id, "text": t.text, "metoo": self.repo.metoo_count(t.id)}

    def river(self, uid, limit=7):
        return [self._view(t, uid) for t in self.repo.river(uid, max(1, min(limit, 20)))]

    def metoo(self, uid, tid):
        if not self.repo.get(tid):
            raise NotFound()
        new = self.repo.add_metoo(tid, uid)
        return {"counted": new, "metoo": self.repo.metoo_count(tid)}

    def report(self, uid, tid):
        n = self.repo.add_report(tid, uid)
        if n is None:
            raise NotFound()
        return {"reports": n}

    def delete(self, uid, tid):
        if not self.repo.delete_own(tid, uid):
            raise NotFound()
        return {"deleted": True}
