import pytest
from app import moderation
from app.embeddings import HashEmbedder
from app.repo import MemoryRepo
from app.service import NotFound, RateLimited, Service


@pytest.fixture
def s(): return Service(MemoryRepo(), HashEmbedder())


def user(s): return Service.uid_from_token(s.new_anonymous_user())


@pytest.mark.parametrize("txt,status", [
    ("I feel like everyone is ahead of me.", "ok"),
    ("call me on 98765 43210", "rejected"),
    ("mail me a@b.com", "rejected"),
    ("see www.example.com", "rejected"),
    ("I will kill him", "rejected"),
    ("aaaaaaaaaaaaaa", "rejected"),
    ("ok", "rejected"),
    ("x" * 300, "rejected"),
    ("sometimes I want to die", "private"),
    ("I keep thinking about suicide", "private"),
])
def test_moderation(txt, status): assert moderation.check(txt).status == status


def test_self_harm_is_private_with_support(s):
    r = s.post_thought(user(s), "I want to end my life")
    assert r["status"] == "private" and "14416" in r["support"]
    assert s.river(user(s)) == []          # never shown to others


def test_similar_and_river_exclude_own(s):
    a, b = user(s), user(s)
    s.post_thought(a, "Everyone around me seems more successful than I am")
    s.post_thought(a, "I miss my grandmother's cooking")
    r = s.post_thought(b, "everyone around me seems more successful")
    assert r["similar"] and "successful" in r["similar"][0]["text"]
    assert all(t["id"] != r["id"] for t in s.river(b))
    assert len(s.river(a)) == 1            # only b's thought, not its own


def test_metoo_once_not_own(s):
    a, b = user(s), user(s)
    tid = s.post_thought(a, "I am tired but cannot switch off")["id"]
    assert s.metoo(b, tid) == {"counted": True, "metoo": 1}
    assert s.metoo(b, tid) == {"counted": False, "metoo": 1}
    assert s.metoo(a, tid)["counted"] is False
    with pytest.raises(NotFound): s.metoo(b, "nope")


def test_reports_hide_after_three(s):
    a = user(s); tid = s.post_thought(a, "something questionable here")["id"]
    for _ in range(3): s.report(user(s), tid)
    assert s.river(user(s)) == []


def test_delete_only_own(s):
    a, b = user(s), user(s); tid = s.post_thought(a, "private worry about work")["id"]
    with pytest.raises(NotFound): s.delete(b, tid)
    assert s.delete(a, tid) == {"deleted": True}


def test_rate_limit(s):
    a = user(s)
    for i in range(30): s.post_thought(a, f"thought number {i} about things")
    with pytest.raises(RateLimited): s.post_thought(a, "one too many thoughts")
