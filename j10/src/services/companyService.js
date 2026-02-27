import {
  addDoc,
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

const companiesRef = collection(db, 'companies');

export const getCompanies = async () => {
  const q = query(companiesRef, orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
};

export const getCompanyById = async (companyId) => {
  const snapshot = await getDoc(doc(db, 'companies', companyId));
  if (!snapshot.exists()) {
    return null;
  }
  return { id: snapshot.id, ...snapshot.data() };
};

export const createCompany = async (payload) => {
  const cleanPayload = {
    nom: payload.nom || '',
    boitePostale: payload.boitePostale || '',
    telephone: payload.telephone || '',
    raisonFiscale: payload.raisonFiscale || '',
    fax: payload.fax || '',
    capitalSocial: payload.capitalSocial || '',
    email: payload.email || '',
    siret: payload.siret || '',
    siteWeb: payload.siteWeb || '',
    siren: payload.siren || '',
    ville: payload.ville || '',
    registreCommercial: payload.registreCommercial || '',
    siegeSocial: payload.siegeSocial || '',
    tva: payload.tva || '',
    pays: payload.pays || '',
    logoName: payload.logoName || '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const created = await addDoc(companiesRef, cleanPayload);
  return created.id;
};

export const updateCompany = async (companyId, payload) => {
  const companyDoc = doc(db, 'companies', companyId);

  await updateDoc(companyDoc, {
    nom: payload.nom || '',
    boitePostale: payload.boitePostale || '',
    telephone: payload.telephone || '',
    raisonFiscale: payload.raisonFiscale || '',
    fax: payload.fax || '',
    capitalSocial: payload.capitalSocial || '',
    email: payload.email || '',
    siret: payload.siret || '',
    siteWeb: payload.siteWeb || '',
    siren: payload.siren || '',
    ville: payload.ville || '',
    registreCommercial: payload.registreCommercial || '',
    siegeSocial: payload.siegeSocial || '',
    tva: payload.tva || '',
    pays: payload.pays || '',
    logoName: payload.logoName || '',
    updatedAt: serverTimestamp(),
  });
};

export const deleteCompany = async (companyId) => {
  await deleteDoc(doc(db, 'companies', companyId));
};
