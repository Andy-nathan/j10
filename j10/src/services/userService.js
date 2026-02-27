import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { db } from '../config/firebase';

const usersRef = collection(db, 'users');

export const getUsers = async () => {
  const q = query(usersRef, orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
};

export const getUserById = async (userId) => {
  const snapshot = await getDoc(doc(db, 'users', userId));
  if (!snapshot.exists()) {
    return null;
  }
  return { id: snapshot.id, ...snapshot.data() };
};

export const updateUser = async (userId, payload) => {
  const userDoc = doc(db, 'users', userId);

  const updatePayload = {
    nom: payload.nom || '',
    email: payload.email || '',
    telephone: payload.telephone || '',
    companyIds: Array.isArray(payload.companyIds) ? payload.companyIds : [],
    updatedAt: serverTimestamp(),
  };

  await updateDoc(userDoc, updatePayload);
};

export const deleteUser = async (userId) => {
  await deleteDoc(doc(db, 'users', userId));
};
