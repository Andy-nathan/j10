const { admin } = require('../firebaseAdmin');

const validateRequiredFields = ({ nom, email, password }) => {
  if (!String(nom || '').trim() || !String(email || '').trim() || !String(password || '')) {
    return 'nom, email and password are required.';
  }

  if (String(password).length < 6) {
    return 'Password must be at least 6 characters.';
  }

  return null;
};

const findCompanyConflicts = async (companyIds = []) => {
  if (!Array.isArray(companyIds) || companyIds.length === 0) {
    return [];
  }

  const usersSnap = await admin.firestore().collection('users').get();
  const conflicts = new Set();

  usersSnap.forEach((doc) => {
    const ids = Array.isArray(doc.data()?.companyIds) ? doc.data().companyIds : [];
    ids.forEach((id) => {
      if (companyIds.includes(id)) conflicts.add(id);
    });
  });

  return Array.from(conflicts);
};

const createManagedUser = async ({ nom, email, telephone, password, companyIds = [] }) => {
  const error = validateRequiredFields({ nom, email, password });
  if (error) {
    return { ok: false, status: 400, message: error };
  }

  const conflicts = await findCompanyConflicts(companyIds);
  if (conflicts.length > 0) {
    return { ok: false, status: 409, message: 'One or more companies are already assigned to another user.' };
  }

  let authUser;

  try {
    authUser = await admin.auth().createUser({
      email: String(email).trim().toLowerCase(),
      password: String(password),
      displayName: String(nom).trim(),
      disabled: false,
    });
  } catch (err) {
    if (err?.code === 'auth/email-already-exists') {
      return { ok: false, status: 409, message: 'Email already exists.' };
    }

    return { ok: false, status: 500, message: 'Failed to create auth user.' };
  }

  const now = admin.firestore.FieldValue.serverTimestamp();

  try {
    await admin.firestore().collection('users').doc(authUser.uid).set({
      uid: authUser.uid,
      nom: String(nom).trim(),
      email: String(email).trim().toLowerCase(),
      telephone: String(telephone || '').trim(),
      companyIds: Array.isArray(companyIds) ? companyIds : [],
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
