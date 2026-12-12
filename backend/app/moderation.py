"""Rule-based moderation. Deliberately simple and transparent; extend the lists for your audience.

Outcomes
  ok        -> may be shared in the river
  private   -> NOT shared (self-harm language); the user gets support info instead of a rejection
  rejected  -> refused (personal info, threats, spam)
"""
import re
from dataclasses import dataclass

MIN_LEN, MAX_LEN = 3, 280

SUPPORT_TEXT = (
    "That sounds really heavy, and you don't have to carry it alone. "
    "If you might hurt yourself, please talk to someone now: in India call Tele-MANAS 14416 "
    "(free, 24x7) or KIRAN 1800-599-0019; elsewhere see findahelpline.com. "
    "Your thought was kept private and was not shared."
)

_SELF_HARM = re.compile(
    r"\b(kill(ing)? myself|end(ing)? my life|suicid\w*|want to die|wanna die|self[- ]?harm\w*|"
    r"hurt(ing)? myself|cut(ting)? myself|don'?t want to (be here|live|exist)|better off dead)\b", re.I)
_THREAT = re.compile(r"\b(i('| wi)?ll|gonna|going to|want to)\s+(kill|hurt|stab|shoot|find)\s+(you|him|her|them|u)\b", re.I)
_EMAIL = re.compile(r"[\w.+-]+@[\w-]+\.[\w.-]+")
_URL = re.compile(r"(https?://|www\.)\S+|\b[\w-]+\.(com|net|org|io|in|co)\b", re.I)
_PHONE = re.compile(r"(?:\+?\d[\s().-]?){8,}")
_REPEAT_CHAR = re.compile(r"(.)\1{9,}")
# Add words to reject here (kept empty on purpose; load your own list).
BLOCKLIST: set[str] = set()


@dataclass
class Verdict:
    status: str            # ok | private | rejected
    reason: str = ""
    support: str = ""


def check(text: str) -> Verdict:
    t = " ".join(text.split())
    if len(t) < MIN_LEN:
        return Verdict("rejected", "too_short")
    if len(t) > MAX_LEN:
        return Verdict("rejected", "too_long")
    if _SELF_HARM.search(t):
        return Verdict("private", "self_harm", SUPPORT_TEXT)
    if _EMAIL.search(t) or _PHONE.search(t) or _URL.search(t):
        return Verdict("rejected", "personal_info_or_link")
    if _THREAT.search(t):
        return Verdict("rejected", "threat")
    if _REPEAT_CHAR.search(t):
        return Verdict("rejected", "spam")
    words = re.findall(r"[a-z']+", t.lower())
    if BLOCKLIST and any(w in BLOCKLIST for w in words):
        return Verdict("rejected", "abusive_language")
    if len(words) >= 6 and len(set(words)) <= len(words) // 3:
        return Verdict("rejected", "spam")
    return Verdict("ok")
