const { admin } = require('../firebaseAdmin');

const normalizeCompanyIds = (companyIds) => {
  if (!Array.isArray(companyIds)) return [];
  return companyIds.map((x) => String(x || '').trim()).filter(Boolean);
};

const createManagedUser = async ({ nom, email, telephone, password, companyIds = [] }) => {
  const safeEmail = String(email || '').trim().toLowerCase();
  const safePassword = String(password || '');
  const safeNom = String(nom || '').trim() || (safeEmail.includes('@') ? safeEmail.split('@')[0] : 'utilisateur');

  if (!safeEmail || !safePassword) {
    return { ok: false, status: 400, message: 'email and password are required.' };
  }

  let authUser;

  try {
    authUser = await admin.auth().createUser({
      email: safeEmail,
      password: safePassword,
      displayName: safeNom,
      disabled: false,
    });
  } catch (err) {
    if (err?.code === 'auth/email-already-exists') {
      return { ok: false, status: 409, message: 'Email already exists.' };
    }

    if (err?.code === 'auth/invalid-password') {
      return { ok: false, status: 400, message: 'Invalid password (Firebase requires at least 6 chars).' };
    }

    return { ok: false, status: 500, message: 'Failed to create auth user.' };
  }

  const now = admin.firestore.FieldValue.serverTimestamp();

  try {
    await admin.firestore().collection('users').doc(authUser.uid).set({
      uid: authUser.uid,
      nom: safeNom,
      email: safeEmail,
      telephone: String(telephone || '').trim(),
      companyIds: normalizeCompanyIds(companyIds),
      active: true,
      role: 'user',
      lastLoginAt: null,
      createdAt: now,
      updatedAt: now,
    });

    return { ok: true, status: 201, data: { uid: authUser.uid } };
  } catch {
    await admin.auth().deleteUser(authUser.uid).catch(() => {});
    return { ok: false, status: 500, message: 'Failed to create Firestore user profile.' };
  }
};

module.exports = {
  createManagedUser,
};
