const express = require('express');
const { AccessToken } = require('livekit-server-sdk');
const app = express();
const port = process.env.PORT || 3000;

app.get('/health', (req, res) => res.json({ ok: true }));

app.get('/token', async (req, res) => {
  const room = req.query.room || 'lx-voice';
  const identity = req.query.identity || `user-${Date.now()}`;
  const at = new AccessToken(
    process.env.LIVEKIT_API_KEY,
    process.env.LIVEKIT_API_SECRET,
    { identity }
  );
  at.addGrant({ roomJoin: true, room });
  res.json({ token: await at.toJwt(), url: process.env.LIVEKIT_URL });
});

app.listen(port, () => console.log(`Listening on ${port}`));
