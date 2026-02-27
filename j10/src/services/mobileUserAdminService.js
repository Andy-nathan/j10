import { auth } from '../config/firebase';

const API_BASE_URL = process.env.REACT_APP_ADMIN_API_URL;

const getOptionalIdToken = async () => {
  const currentUser = auth.currentUser;
  if (!currentUser) return null;

  try {
    return await currentUser.getIdToken();
  } catch {
    return null;
  }
};

export const createMobileUserByAdmin = async ({ nom, email, telephone, password, companyIds }) => {
  if (!API_BASE_URL) {
    throw new Error('REACT_APP_ADMIN_API_URL is missing in .env');
  }

  const token = await getOptionalIdToken();

  const headers = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}/admin/users`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      nom: (nom || '').trim(),
      email: (email || '').trim().toLowerCase(),
      telephone: (telephone || '').trim(),
      password: password || '',
      companyIds: Array.isArray(companyIds) ? companyIds : [],
    }),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data?.message || 'Backend request failed.');
    error.status = response.status;
    throw error;
  }

  return data;
};

export const getFunctionErrorMessage = (error) => {
  const status = error?.status;
  const message = error?.message || '';

  if (message.includes('REACT_APP_ADMIN_API_URL')) return 'URL API admin manquante dans .env';
  if (status === 400) return 'Donnees invalides. Verifie les champs obligatoires.';
  if (status === 409) return 'Email deja utilise ou contrainte metier detectee.';

  return message || 'Erreur serveur lors de la creation utilisateur.';
};
