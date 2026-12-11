-- Push notifications and assignment deadlines (additive only).
-- Optional deadline per assignment; absent row = no deadline.
CREATE TABLE IF NOT EXISTS assignment_due(assignment_id TEXT PRIMARY KEY REFERENCES assignments(id),due REAL NOT NULL,set_at REAL NOT NULL);
CREATE INDEX IF NOT EXISTS assignment_due_time ON assignment_due(due);
-- One browser subscription belongs to exactly one account (re-subscribing on a shared device moves it).
CREATE TABLE IF NOT EXISTS push_subscriptions(endpoint TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id),p256dh TEXT NOT NULL,auth TEXT NOT NULL,created REAL NOT NULL,failures INTEGER NOT NULL DEFAULT 0);
CREATE INDEX IF NOT EXISTS push_subscriptions_user ON push_subscriptions(user_id);
-- Every notice is pushed to an account at most once.
CREATE TABLE IF NOT EXISTS push_sent(user_id TEXT NOT NULL REFERENCES users(id),event_id TEXT NOT NULL,sent REAL NOT NULL,PRIMARY KEY(user_id,event_id));
CREATE INDEX IF NOT EXISTS push_sent_time ON push_sent(sent);
-- VAPID key pair of this site, created by the Worker on first use.
CREATE TABLE IF NOT EXISTS push_keys(id INTEGER PRIMARY KEY CHECK(id=1),public_key TEXT NOT NULL,private_jwk TEXT NOT NULL,created REAL NOT NULL);
-- "New student joined" notices start from the moment this migration is applied (older students are not news).
INSERT OR IGNORE INTO app_meta(name,value) VALUES('notifications_since',CAST(strftime('%s','now') AS TEXT));
