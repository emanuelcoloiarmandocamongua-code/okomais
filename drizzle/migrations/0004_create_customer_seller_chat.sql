CREATE TABLE public.chat_conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  visitor_token_hash text NOT NULL UNIQUE,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'closed')),
  last_message_at timestamp with time zone NOT NULL DEFAULT now(),
  last_customer_message_at timestamp with time zone,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);
GRANT SELECT ON public.chat_conversations TO authenticated;
GRANT ALL ON public.chat_conversations TO service_role;
ALTER TABLE public.chat_conversations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read chat conversations"
  ON public.chat_conversations
  FOR SELECT
  TO authenticated
  USING (private.has_role(auth.uid(), 'admin'::app_role));

CREATE TABLE public.chat_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid NOT NULL REFERENCES public.chat_conversations(id) ON DELETE CASCADE,
  sender text NOT NULL CHECK (sender IN ('customer', 'seller')),
  body text NOT NULL CHECK (char_length(btrim(body)) BETWEEN 1 AND 2000),
  created_at timestamp with time zone NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.chat_messages TO authenticated;
GRANT ALL ON public.chat_messages TO service_role;
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read chat messages"
  ON public.chat_messages
  FOR SELECT
  TO authenticated
  USING (private.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins reply in chat"
  ON public.chat_messages
  FOR INSERT
  TO authenticated
  WITH CHECK (
    sender = 'seller'
    AND private.has_role(auth.uid(), 'admin'::app_role)
  );

CREATE FUNCTION public.touch_chat_conversation_on_message()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  UPDATE public.chat_conversations
  SET last_message_at = NEW.created_at,
      updated_at = NEW.created_at
  WHERE id = NEW.conversation_id;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.touch_chat_conversation_on_message() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.touch_chat_conversation_on_message() TO service_role;
CREATE TRIGGER chat_message_updates_conversation
  AFTER INSERT ON public.chat_messages
  FOR EACH ROW
  EXECUTE FUNCTION public.touch_chat_conversation_on_message();

CREATE FUNCTION public.send_customer_chat_message(_visitor_token_hash text, _body text)
RETURNS TABLE(conversation_id uuid, message_id uuid)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_conversation_id uuid;
  v_message_id uuid;
BEGIN
  IF _visitor_token_hash IS NULL OR _visitor_token_hash !~ '^[0-9a-f]{64}$' THEN
    RAISE EXCEPTION 'Invalid visitor token' USING ERRCODE = '22023';
  END IF;
  IF _body IS NULL OR char_length(btrim(_body)) < 1 OR char_length(_body) > 2000 THEN
    RAISE EXCEPTION 'Message must contain between 1 and 2000 characters' USING ERRCODE = '22023';
  END IF;

  SELECT c.id INTO v_conversation_id
  FROM public.chat_conversations AS c
  WHERE c.visitor_token_hash = _visitor_token_hash
  FOR UPDATE;

  IF v_conversation_id IS NULL THEN
    INSERT INTO public.chat_conversations (visitor_token_hash, last_customer_message_at)
    VALUES (_visitor_token_hash, now())
    RETURNING id INTO v_conversation_id;
  ELSE
    UPDATE public.chat_conversations AS c
    SET last_customer_message_at = now()
    WHERE c.id = v_conversation_id
      AND (c.last_customer_message_at IS NULL OR c.last_customer_message_at <= now() - interval '2 seconds');
    IF NOT FOUND THEN
      RAISE EXCEPTION 'Please wait before sending another message' USING ERRCODE = 'P0001';
    END IF;
  END IF;

  INSERT INTO public.chat_messages (conversation_id, sender, body)
  VALUES (v_conversation_id, 'customer', btrim(_body))
  RETURNING id INTO v_message_id;

  RETURN QUERY SELECT v_conversation_id, v_message_id;
END;
$$;
REVOKE ALL ON FUNCTION public.send_customer_chat_message(text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.send_customer_chat_message(text, text) TO service_role;

ALTER PUBLICATION supabase_realtime ADD TABLE public.chat_messages;