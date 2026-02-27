require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { initFirebaseAdmin } = require('./firebaseAdmin');
const { createManagedUser } = require('./services/userProvisioning');

initFirebaseAdmin();

const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json());

app.get('/health', (_req, res) => {
  res.status(200).json({ ok: true });
});

// No auth/admin middleware: open endpoint for user creation (temporary mode).
app.post('/admin/users', async (req, res) => {
  const result = await createManagedUser(req.body || {});

  if (!result.ok) {
    return res.status(result.status).json({ message: result.message });
  }

  return res.status(result.status).json(result.data);
});

const port = Number(process.env.PORT || 8080);
app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`Admin API listening on port ${port}`);
});
