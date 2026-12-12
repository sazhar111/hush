CREATE EXTENSION IF NOT EXISTS vector;
CREATE TABLE IF NOT EXISTS users    (id TEXT PRIMARY KEY, created_at TIMESTAMPTZ DEFAULT now());
CREATE TABLE IF NOT EXISTS thoughts (
  id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  text TEXT NOT NULL, embedding vector(384) NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('visible','private','hidden')),
  created_at TIMESTAMPTZ DEFAULT now());
CREATE TABLE IF NOT EXISTS metoo   (thought_id TEXT REFERENCES thoughts(id) ON DELETE CASCADE, user_id TEXT, PRIMARY KEY (thought_id,user_id));
CREATE TABLE IF NOT EXISTS reports (thought_id TEXT REFERENCES thoughts(id) ON DELETE CASCADE, user_id TEXT, PRIMARY KEY (thought_id,user_id));
CREATE INDEX IF NOT EXISTS thoughts_vis_idx ON thoughts(status);
CREATE INDEX IF NOT EXISTS thoughts_emb_idx ON thoughts USING hnsw (embedding vector_cosine_ops);
