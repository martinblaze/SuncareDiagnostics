-- Support push notifications for anonymous live chat visitors

-- Make user_id nullable (anonymous visitors have no user account)
ALTER TABLE push_subscriptions ALTER COLUMN user_id DROP NOT NULL;

-- Add visitor_token for anonymous push subscriptions
ALTER TABLE push_subscriptions ADD COLUMN IF NOT EXISTS visitor_token text;

-- Unique constraint for visitor subscriptions
CREATE UNIQUE INDEX IF NOT EXISTS push_subs_visitor_endpoint_uniq
  ON push_subscriptions (visitor_token, endpoint) WHERE visitor_token IS NOT NULL;

-- Allow anonymous inserts for visitor push subscriptions
CREATE POLICY "Anon insert visitor push sub" ON push_subscriptions
  FOR INSERT WITH CHECK (visitor_token IS NOT NULL AND user_id IS NULL);

-- Add visitor_token to live_chats so we can find the subscription later
ALTER TABLE live_chats ADD COLUMN IF NOT EXISTS visitor_token text;
