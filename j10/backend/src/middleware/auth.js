const { admin } = require('../firebaseAdmin');

const verifyFirebaseToken = async (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  const [, token] = authHeader.split(' ');

  if (!token) {
    return res.status(401).json({ message: 'Missing bearer token.' });
  }

  try {
    const decoded = await admin.auth().verifyIdToken(token);
    req.auth = decoded;
    return next();
  } catch {
    return res.status(401).json({ message: 'Invalid Firebase token.' });
  }
};

const requireAdminRole = async (req, res, next) => {
  // Temporary bypass for setup/debug only.
  if (process.env.SKIP_ADMIN_ROLE_CHECK === 'true') {
    return next();
  }

  try {
    const adminDoc = await admin.firestore().collection('admins').doc(req.auth.uid).get();

    if (!adminDoc.exists || adminDoc.data()?.role !== 'admin') {
      return res.status(403).json({ message: 'Admin role required.' });
    }

    return next();
  } catch {
    return res.status(500).json({ message: 'Failed to validate admin role.' });
  }
};

module.exports = {
  verifyFirebaseToken,
  requireAdminRole,
};
