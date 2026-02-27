import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { X } from 'lucide-react';
import { getCompanies } from '../services/companyService';
import { createMobileUserByAdmin, getFunctionErrorMessage } from '../services/mobileUserAdminService';
import { getUserById, getUsers, updateUser } from '../services/userService';
import '../page_css/ajoutUtilisateur.css';

const initialState = {
  nom: '',
  email: '',
  telephone: '',
  password: '',
  confirmPassword: '',
  companyIds: [],
};

const AjoutUtilisateur = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const userId = searchParams.get('id');
  const isEditMode = Boolean(userId);

  const [formData, setFormData] = useState(initialState);
  const [companies, setCompanies] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingInitial, setLoadingInitial] = useState(true);

  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const [companyData, usersData] = await Promise.all([getCompanies(), getUsers()]);
        setCompanies(companyData);
        setUsers(usersData);

        if (isEditMode) {
          const userData = await getUserById(userId);
          if (!userData) {
            window.alert('Utilisateur introuvable.');
            navigate('/utilisateur');
            return;
          }

          setFormData((prev) => ({
            ...prev,
            nom: userData.nom || userData.name || '',
            email: userData.email || '',
            telephone: userData.telephone || userData.phone || '',
            companyIds: Array.isArray(userData.companyIds) ? userData.companyIds : [],
          }));
        }
      } catch {
        window.alert('Erreur de chargement des donnees.');
      } finally {
        setLoadingInitial(false);
      }
    };

    loadInitialData();
  }, [isEditMode, navigate, userId]);

  const companyMap = useMemo(() => {
    const map = new Map();
    companies.forEach((item) => map.set(item.id, item.nom || item.name || 'Entreprise'));
    return map;
  }, [companies]);

  const lockedCompanyIds = useMemo(() => {
    const set = new Set();

    users.forEach((user) => {
      if (isEditMode && user.id === userId) {
        return;
      }

      const ids = Array.isArray(user.companyIds) ? user.companyIds : [];
      ids.forEach((id) => set.add(id));
    });

    return set;
  }, [users, isEditMode, userId]);

  const entrepriseOptions = useMemo(() => {
    const selected = new Set(formData.companyIds);

    return companies
      .filter((item) => !lockedCompanyIds.has(item.id) || selected.has(item.id))
      .map((item) => ({ id: item.id, name: item.nom || item.name || 'Entreprise' }));
  }, [companies, lockedCompanyIds, formData.companyIds]);

  const handleClose = () => {
    navigate(-1);
  };

  const onChange = (field) => (event) => {
    setFormData((prev) => ({
      ...prev,
      [field]: event.target.value,
    }));
  };

  const onToggleCompany = (companyId) => {
    setFormData((prev) => {
      const exists = prev.companyIds.includes(companyId);
      return {
        ...prev,
        companyIds: exists ? prev.companyIds.filter((id) => id !== companyId) : [...prev.companyIds, companyId],
      };
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formData.nom.trim() || !formData.email.trim()) {
      window.alert('Nom et email sont obligatoires.');
      return;
    }

    if (!isEditMode && !formData.password) {
      window.alert('Mot de passe obligatoire a la creation.');
      return;
    }

    if (!isEditMode && formData.password !== formData.confirmPassword) {
      window.alert('La confirmation du mot de passe ne correspond pas.');
      return;
    }

    const selectedIds = Array.isArray(formData.companyIds) ? formData.companyIds : [];
    const alreadyAssigned = selectedIds.filter((id) => lockedCompanyIds.has(id));
    if (alreadyAssigned.length > 0) {
      window.alert('Certaines entreprises selectionnees sont deja assignees a un autre utilisateur. Recharge la page.');
      return;
    }

    setLoading(true);
    try {
      if (isEditMode) {
        await updateUser(userId, {
          nom: formData.nom,
          email: formData.email,
          telephone: formData.telephone,
          companyIds: formData.companyIds,
        });
      } else {
        await createMobileUserByAdmin({
          nom: formData.nom,
          email: formData.email,
          telephone: formData.telephone,
          password: formData.password,
          companyIds: formData.companyIds,
        });
      }

      navigate('/utilisateur');
    } catch (error) {
      window.alert(getFunctionErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  if (loadingInitial) {
    return (
      <div className="ajuser-overlay">
        <section className="ajuser-modal">
          <h2>Chargement...</h2>
        </section>
      </div>
    );
  }

  return (
    <div className="ajuser-overlay">
      <section className="ajuser-modal">
        <button type="button" className="ajuser-close" aria-label="Fermer" onClick={handleClose}>
          <X size={34} />
        </button>

        <h2>{isEditMode ? 'Modifier un utilisateur' : 'Ajouter un utilisateur'}</h2>

        <form onSubmit={handleSubmit}>
          <div className="ajuser-body">
            <div className="ajuser-form">
              <label><span>nom</span><input type="text" value={formData.nom} onChange={onChange('nom')} /></label>
              <label><span>adresse mail</span><input type="email" value={formData.email} onChange={onChange('email')} /></label>
              <label><span>numero de telephone</span><input type="text" value={formData.telephone} onChange={onChange('telephone')} /></label>

              {!isEditMode && (
                <>
                  <label><span>mot de passe</span><input type="password" value={formData.password} onChange={onChange('password')} /></label>
                  <label><span>confirmer le mot de passe</span><input type="password" value={formData.confirmPassword} onChange={onChange('confirmPassword')} /></label>
                </>
              )}

              {isEditMode && (
                <small style={{ color: '#666' }}>
                  Le mot de passe se modifie cote backend admin (Function dediee), pas dans ce formulaire.
                </small>
              )}

              {formData.companyIds.length > 0 && (
                <small style={{ color: '#666' }}>
                  Entreprises liees: {formData.companyIds.map((id) => companyMap.get(id) || id).join(', ')}
                </small>
              )}
            </div>

            <aside className="ajuser-side">
              <h3>entreprise</h3>
              <div className="ajuser-list">
                {entrepriseOptions.length === 0 && <small>Aucune entreprise disponible.</small>}

                {entrepriseOptions.map((item) => (
                  <label key={item.id} className="ajuser-check-item">
                    <input
                      type="checkbox"
                      checked={formData.companyIds.includes(item.id)}
                      onChange={() => onToggleCompany(item.id)}
                    />
                    <span>{item.name}</span>
                  </label>
                ))}
              </div>
            </aside>
          </div>

          <div className="ajuser-footer">
            <button type="submit" disabled={loading}>{loading ? 'enregistrement...' : 'enregistrer'}</button>
          </div>
        </form>
      </section>
    </div>
  );
};

export default AjoutUtilisateur;
