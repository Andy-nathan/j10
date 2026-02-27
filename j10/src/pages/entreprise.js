import { useEffect, useMemo, useState } from 'react';
import { Search, Plus, Pencil, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { deleteCompany, getCompanies } from '../services/companyService';
import '../page_css/entreprise.css';

const Entreprise = () => {
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState('');
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadCompanies = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await getCompanies();
      setCompanies(data);
    } catch {
      setError('Impossible de charger les entreprises. Verifie la configuration Firebase.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCompanies();
  }, []);

  const filteredCompanies = useMemo(() => {
    const value = searchTerm.trim().toLowerCase();
    if (!value) {
      return companies;
    }

    return companies.filter((item) => {
      const name = item.nom || item.name || '';
      const phone = item.telephone || item.phone || '';
      const vat = item.tva || item.vat || '';
      const city = item.ville || item.city || '';

      const fields = [name, phone, vat, city]
        .map((x) => x.toString().toLowerCase())
        .join(' ');

      return fields.includes(value);
    });
  }, [companies, searchTerm]);

  const handleDelete = async (companyId) => {
    const confirmed = window.confirm('Supprimer cette entreprise ?');
    if (!confirmed) {
      return;
    }

    try {
      await deleteCompany(companyId);
      setCompanies((prev) => prev.filter((item) => item.id !== companyId));
    } catch {
      window.alert('Echec de la suppression.');
    }
  };

  return (
    <div className="entreprise-page">
      <header className="entreprise-header">
        <h1>Entreprises</h1>
      </header>

      <section className="entreprise-toolbar">
        <div className="entreprise-search">
          <input
            type="text"
            placeholder="Rechercher"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
          <Search size={14} />
        </div>
        <button onClick={() => navigate('/ajoutEntreprise')} type="button" className="entreprise-add-btn">
          <Plus size={14} />
          <span>ajouter</span>
        </button>
      </section>

      <p className="entreprise-section-label">listes des entreprises</p>

      {loading && <p className="entreprise-section-label">Chargement...</p>}
      {!!error && <p className="entreprise-section-label" style={{ color: '#d53737' }}>{error}</p>}

      <section className="entreprise-grid">
        {!loading && !error && filteredCompanies.length === 0 && (
          <p className="entreprise-section-label">Aucune entreprise trouvee.</p>
        )}

        {filteredCompanies.map((item) => {
          const companyName = item.nom || item.name || 'Entreprise';
          const companyPhone = item.telephone || item.phone || '-';
          const companyVat = item.tva || item.vat || '-';
          const companyCity = item.ville || item.city || '-';

          return (
            <article className="entreprise-card" key={item.id}>
              <div className="entreprise-card-head">
                <div className="entreprise-logo-box">{companyName.charAt(0).toUpperCase()}</div>
                <h3>{companyName}</h3>
              </div>

              <div className="entreprise-card-meta">
                <div>
                  <small>ville</small>
                  <span>{companyCity}</span>
                </div>
                <div>
                  <small>telephone</small>
                  <span>{companyPhone}</span>
                </div>
                <div>
                  <small>TVA</small>
                  <span>{companyVat}</span>
                </div>
              </div>

              <div className="entreprise-card-actions">
                <button type="button" aria-label="Modifier" onClick={() => navigate(`/ajoutEntreprise?id=${item.id}`)}>
                  <Pencil size={13} />
                </button>
                <button type="button" aria-label="Supprimer" className="danger" onClick={() => handleDelete(item.id)}>
                  <Trash2 size={13} />
                </button>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
};

export default Entreprise;
