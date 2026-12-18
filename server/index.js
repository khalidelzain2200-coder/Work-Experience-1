const path = require('path');
const express = require('express');
const { sendToSupport } = require('./support');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, '..', 'public'), { extensions: ['html'] }));

app.post('/contact', (req, res) => {
  const name = (req.body.name || '').trim();
  const email = (req.body.email || '').trim();
  const message = (req.body.message || '').trim();

  // Spam checks: silently drop the submission but send back the normal response
  const website = String(req.body.website || '').trim();
  const loadedAt = Number(String(req.body.formLoadedAt || '').trim());
  const timeOnPage = Date.now() - loadedAt;

  const honeypotFilled = website !== '';
  const badTiming =
    String(req.body.formLoadedAt || '').trim() === '' ||
    !Number.isFinite(loadedAt) ||
    timeOnPage < 0 ||
    timeOnPage <= 3000;

  if (honeypotFilled || badTiming) {
    return res.json({ ok: true });
  }

  if (!name || !email || !message) {
    return res.status(400).json({ ok: false, error: 'Please fill in your name, email and message.' });
  }

  sendToSupport({ name, email, message });
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`Calico Media site running at http://localhost:${PORT}`);
});
