-- «Разбор с учителем»: reason and teacher reply for flagged tasks, plus messages not tied to a task (additive only).
ALTER TABLE task_issues ADD COLUMN reason TEXT;
ALTER TABLE task_issues ADD COLUMN reply TEXT;
ALTER TABLE task_issues ADD COLUMN replied REAL;
CREATE INDEX IF NOT EXISTS task_issues_reporter ON task_issues(reporter_id,practice_id,item_index);
CREATE TABLE IF NOT EXISTS student_messages(
 id TEXT PRIMARY KEY,
 teacher_id TEXT NOT NULL REFERENCES users(id),
 reporter_id TEXT NOT NULL REFERENCES users(id),
 comment TEXT NOT NULL,
 request_id TEXT NOT NULL,
 created REAL NOT NULL,
 status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open','resolved')),
 resolved REAL,
 reply TEXT,
 replied REAL,
 UNIQUE(reporter_id,request_id)
);
CREATE INDEX IF NOT EXISTS student_messages_teacher ON student_messages(teacher_id,status,created);
