CREATE TABLE IF NOT EXISTS delivery_events (
 phone_id TEXT NOT NULL,
 message_id TEXT NOT NULL,
 status TEXT NOT NULL,
 event_time TEXT NOT NULL,
 error_codes TEXT NOT NULL DEFAULT '[]',
 PRIMARY KEY (phone_id,message_id,status,event_time)
);
