const express = require('express');
const { AccessToken } = require('livekit-server-sdk');

const app = express();
app.use(express.json());

app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type,Authorization');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

app.get('/health', (req, res) => {
  res.json({ ok: true });
});

app.post('/api/voice/token', async (req, res) => {
  try {
    const { LIVEKIT_URL, LIVEKIT_API_KEY, LIVEKIT_API_SECRET } = process.env;
    if (!LIVEKIT_URL || !LIVEKIT_API_KEY || !LIVEKIT_API_SECRET) {
      return res.status(500).json({ error: 'Missing LiveKit environment variables' });
    }

    const { roomName, room, identity, participantName, name } = req.body || {};
    const targetRoom = roomName || room || 'voice-lobby';
    const userIdentity = identity || participantName || name || `user-${Date.now()}`;

    const at = new AccessToken(LIVEKIT_API_KEY, LIVEKIT_API_SECRET, {
      identity: String(userIdentity),
      name: String(participantName || name || userIdentity),
    });

    at.addGrant({
      roomJoin: true,
      room: String(targetRoom),
      canPublish: true,
      canSubscribe: true,
    });

    const token = await at.toJwt();
    return res.json({
      token,
      url: LIVEKIT_URL,
      room: targetRoom,
    });
  } catch (err) {
    console.error('Token generation error:', err);
    return res.status(500).json({ error: err.message || 'Token generation failed' });
  }
});

app.post('/api/lx/cosmetics/equip', (req, res) => {
  const { itemId, slot, category, equipped } = req.body || {};
  if (!itemId) {
    return res.status(400).json({ ok: false, error: 'itemId is required' });
  }
  return res.json({
    ok: true,
    itemId,
    slot: slot || category || null,
    equipped: equipped !== false,
  });
});

process.on('unhandledRejection', (err) => {
  console.error('Unhandled rejection:', err);
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught exception:', err);
});

const port = process.env.PORT || 10000;
app.listen(port, '0.0.0.0', () => {
  console.log(`Listening on ${port}`);
});
