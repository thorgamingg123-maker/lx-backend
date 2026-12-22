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
    const { roomName, room, identity, participantName, name } = req.body || {};
    const targetRoom = roomName || room || 'voice-lobby';
    const userIdentity = identity || participantName || name || `user-${Date.now()}`;

    const at = new AccessToken(
      process.env.LIVEKIT_API_KEY,
      process.env.LIVEKIT_API_SECRET,
      { identity: String(userIdentity), name: String(participantName || userIdentity) }
    );
    at.addGrant({
      roomJoin: true,
      room: String(targetRoom),
      canPublish: true,
      canSubscribe: true,
    });

    const token = await at.toJwt();
    res.json({
      token,
      url: process.env.LIVEKIT_URL,
      room: targetRoom,
    });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Token generation failed' });
  }
});

const port = process.env.PORT || 10000;
app.listen(port, () => console.log(`Listening on ${port}`));
