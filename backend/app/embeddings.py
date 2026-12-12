"""Turns a thought into a 384-d unit vector so similar *meanings* land close together.

EMBEDDINGS=st    -> sentence-transformers all-MiniLM-L6-v2 (real semantic matching; pip install sentence-transformers)
EMBEDDINGS=hash  -> dependency-free hashed word/char n-grams (default). Lexical only: good for tests and
                    demos, but "everyone is ahead of me" will NOT match "others seem more successful".
"""
import hashlib
import os
import re

import numpy as np

DIM = 384


class HashEmbedder:
    min_score = 0.25

    def encode(self, text: str) -> np.ndarray:
        v = np.zeros(DIM, dtype=np.float32)
        t = " ".join(re.findall(r"[a-z']+", text.lower()))
        feats = t.split() + [t[i:i + 3] for i in range(max(0, len(t) - 2))]
        for f in feats:
            h = int.from_bytes(hashlib.blake2b(f.encode(), digest_size=8).digest(), "big")
            v[h % DIM] += 1.0 if (h >> 63) else -1.0
        n = np.linalg.norm(v)
        return v / n if n else v


class STEmbedder:
    min_score = 0.45

    def __init__(self):
        from sentence_transformers import SentenceTransformer
        self.m = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")

    def encode(self, text: str) -> np.ndarray:
        return np.asarray(self.m.encode(text, normalize_embeddings=True), dtype=np.float32)


def get_embedder():
    if os.getenv("EMBEDDINGS", "hash") == "st":
        return STEmbedder()
    return HashEmbedder()
