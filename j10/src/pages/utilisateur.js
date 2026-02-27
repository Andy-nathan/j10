import { useEffect, useMemo, useState } from 'react';
import { Search, Plus, Pencil, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getCompanies } from '../services/companyService';
import { deleteUser, getUsers } from '../services/userService';
import '../page_css/utilisateur.css';

const formatDate = (rawDate) => {
  if (!rawDate) {
    return '-';
  }

  if (typeof rawDate?.toDate === 'function') {
    return rawDate.toDate().toLocaleDateString('fr-FR');
  }

  const date = new Date(rawDate);
  if (Number.isNaN(date.getTime())) {
    return '-';
  }

  return date.toLocaleDateString('fr-FR');
};

const Utilisateur = () => {
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState('');
  const [users, setUsers] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const companyMap = useMemo(() => {
    const map = new Map();
    companies.forEach((company) => {
      map.set(company.id, company.nom || company.name || 'Entreprise');
    });
    return map;
  }, [companies]);

  const getCompanyLabel = (companyIds) => {
    if (!Array.isArray(companyIds) || companyIds.length === 0) {
      return '-';
    }

    const names = companyIds.map((id) => companyMap.get(id) || id);
    return names.join(', ');
  };

  const loadData = async () => {
    try {
      setLoading(true);
      setError('');

      const [usersData, companiesData] = await Promise.all([getUsers(), getCompanies()]);
      setUsers(usersData);
      setCompanies(companiesData);
    } catch {
      setError('Impossible de charger les utilisateurs/entreprises. Verifie la configuration Firebase.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredUsers = useMemo(() => {
    const value = searchTerm.trim().toLowerCase();
    if (!value) {
      return users;
    }

    return users.filter((item) => {
      const companyLabel = getCompanyLabel(item.companyIds).toLowerCase();
      const fields = [item.nom, item.email, companyLabel]
        .map((x) => (x || '').toString().toLowerCase())
        .join(' ');

      return fields.includes(value);
    });
  }, [users, searchTerm, companies]);

  const handleDelete = async (userId) => {
    const confirmed = window.confirm('Supprimer cet utilisateur ?');
    if (!confirmed) {
      return;
    }

    try {
      await deleteUser(userId);
      setUsers((prev) => prev.filter((item) => item.id !== userId));
    } catch {
      window.alert('Echec de la suppression.');
    }
  };

  return (
    <div className="utilisateur-page">
      <header className="utilisateur-header">
        <h1>Utilisateurs</h1>
      </header>

      <section className="utilisateur-toolbar">
        <div className="utilisateur-search">
          <input
            type="text"
            placeholder="Rechercher"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
          <Search size={14} />
        </div>
        <button onClick={() => navigate('/ajoutUtilisateur')} type="button" className="utilisateur-add-btn">
          <Plus size={14} />
          <span>ajouter</span>
        </button>
      </section>

      <p className="utilisateur-section-label">liste des utilisateurs</p>
      {loading && <p className="utilisateur-section-label">Chargement...</p>}
      {!!error && <p className="utilisateur-section-label" style={{ color: '#d53737' }}>{error}</p>}

      <section className="utilisateur-table-wrap">
        <table className="utilisateur-table">
          <thead>
            <tr>
              <th>nom</th>
              <th>Email</th>
              <th>entreprise assignee</th>
              <th>derniere connexion</th>
              <th>actions</th>
            </tr>
          </thead>
          <tbody>
            {!loading && !error && filteredUsers.length === 0 && (
              <tr>
                <td colSpan={5}>Aucun utilisateur trouve.</td>
              </tr>
            )}

            {filteredUsers.map((row) => (
              <tr key={row.id}>
                <td>{row.nom || '-'}</td>
                <td>{row.email || '-'}</td>
                <td>{getCompanyLabel(row.companyIds)}</td>
                <td>{formatDate(row.lastLoginAt)}</td>
                <td className="utilisateur-actions">
                  <button type="button" aria-label="Modifier" onClick={() => navigate(`/ajoutUtilisateur?id=${row.id}`)}>
                    <Pencil size={13} />
                  </button>
                  <button type="button" aria-label="Supprimer" onClick={() => handleDelete(row.id)}>
                    <Trash2 size={13} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
};

export default Utilisateur;
