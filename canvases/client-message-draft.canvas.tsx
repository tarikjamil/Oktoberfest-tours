import {
  Button,
  Callout,
  H1,
  Row,
  Stack,
  Text,
  TextArea,
  useCanvasAction,
  useCanvasState,
} from "cursor/canvas";

const SUBJECT = "";

const DRAFT = `Hey Toby,

Quick update on Oktoberfest.

Package inquire forms are fixed and styled like Pamplona, homepage sliders are working again, and form fills are tracked in GA (with the page path) so we can see which pages convert.

let me know what other tasks the other company wants us to do on the site as well as if you have specific tasks for me

thanks`;

export default function ClientMessageDraft() {
  const [message, setMessage] = useCanvasState("message", DRAFT);
  const [subject, setSubject] = useCanvasState("subject", SUBJECT);
  const dispatch = useCanvasAction();

  return (
    <Stack gap={16} style={{ padding: 24, maxWidth: 720 }}>
      <Stack gap={6}>
        <H1>Client message draft</H1>
        <Text tone="secondary" size="small">
          Edit freely below. When it sounds like you, click “Lock my voice”; that
          opens a chat so I can save your wording into your client-message skill.
        </Text>
      </Stack>

      <Callout tone="info">
        Toby · WhatsApp · same register as your Pamplona update · no AI
        visibility rehash
      </Callout>

      <Stack gap={6}>
        <Text weight="semibold" size="small">
          Subject
        </Text>
        <TextArea
          value={subject}
          onChange={setSubject}
          rows={2}
          placeholder="Email subject (skip for WhatsApp)"
        />
      </Stack>

      <Stack gap={6}>
        <Text weight="semibold" size="small">
          Message
        </Text>
        <TextArea
          value={message}
          onChange={setMessage}
          rows={18}
          placeholder="Write the client message…"
        />
      </Stack>

      <Row gap={8}>
        <Button
          variant="primary"
          onClick={() =>
            dispatch({
              type: "newComposerChat",
              userPrompt:
                "I finished editing the client message in @client-message-draft.canvas.tsx. Read the current Subject and Message from that canvas state (or ask me to paste if you cannot read canvas state), then update my personal client-messages skill with what changed vs the AI draft — tone, phrasing, length, and any habits. Confirm what you learned in one short reply.",
            })
          }
        >
          Lock my voice
        </Button>
        <Button
          variant="secondary"
          onClick={() => {
            setMessage(DRAFT);
            setSubject(SUBJECT);
          }}
        >
          Reset to AI draft
        </Button>
      </Row>

      <Text tone="secondary" size="small">
        Tip: you can also say in chat “save my voice from the message canvas”
        after editing.
      </Text>
    </Stack>
  );
}
