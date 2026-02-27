import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db, googleProvider } from '../config/firebase';

const adminDocRef = (uid) => doc(db, 'admins', uid);

const ensureAdminProfile = async (user, fallbackName = '') => {
  const payload = {
    uid: user.uid,
    email: user.email || '',
    name: user.displayName || fallbackName || '',
    role: 'admin',
    provider: user.providerData?.[0]?.providerId || 'password',
    updatedAt: serverTimestamp(),
  };

  await setDoc(
    adminDocRef(user.uid),
    {
      ...payload,
      createdAt: serverTimestamp(),
    },
    { merge: true },
  );
};

const assertIsAdmin = async (uid) => {
  const snap = await getDoc(adminDocRef(uid));
  if (!snap.exists()) {
    throw new Error('Compte non autorise pour la partie administrateur.');
  }

  const adminData = snap.data();
  if (adminData.role !== 'admin') {
    throw new Error('Ce compte ne possede pas le role administrateur.');
  }

  return adminData;
};

export const registerAdminWithEmail = async ({ email, password, name }) => {
  const credential = await createUserWithEmailAndPassword(auth, email, password);
  await ensureAdminProfile(credential.user, name);
  return credential.user;
};

export const registerAdminWithGoogle = async () => {
  const credential = await signInWithPopup(auth, googleProvider);
  await ensureAdminProfile(credential.user);
  return credential.user;
};

export const loginAdminWithEmail = async ({ email, password }) => {
  const credential = await signInWithEmailAndPassword(auth, email, password);

  try {
    await assertIsAdmin(credential.user.uid);
    return credential.user;
  } catch (error) {
    await signOut(auth);
    throw error;
  }
};

export const sendResetPassword = async (email) => {
  await sendPasswordResetEmail(auth, email);
};

export const logoutAdmin = async () => {
  await signOut(auth);
};

export const getAdminProfile = async (uid) => {
  const snap = await getDoc(adminDocRef(uid));
  return snap.exists() ? snap.data() : null;
};

export const getAuthErrorMessage = (error) => {
  const code = error?.code || '';

  if (code.includes('auth/invalid-credential')) return 'Email ou mot de passe invalide.';
  if (code.includes('auth/user-not-found')) return 'Aucun utilisateur trouve avec cet email.';
  if (code.includes('auth/wrong-password')) return 'Mot de passe incorrect.';
  if (code.includes('auth/email-already-in-use')) return 'Cet email est deja utilise.';
  if (code.includes('auth/weak-password')) return 'Mot de passe trop faible (min 6 caracteres).';
  if (code.includes('auth/invalid-email')) return 'Adresse email invalide.';
  if (code.includes('auth/popup-closed-by-user')) return 'Connexion Google annulee.';
  if (code.includes('auth/too-many-requests')) return 'Trop de tentatives, reessayez plus tard.';

  return error?.message || 'Une erreur est survenue.';
};
