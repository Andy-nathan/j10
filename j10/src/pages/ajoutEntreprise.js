import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { X, BriefcaseBusiness } from 'lucide-react';
import { createCompany, getCompanyById, updateCompany } from '../services/companyService';
import '../page_css/ajoutEntreprise.css';

const initialState = {
  nom: '',
  boitePostale: '',
  telephone: '',
  raisonFiscale: '',
  fax: '',
  capitalSocial: '',
  email: '',
  siret: '',
  siteWeb: '',
  siren: '',
  ville: '',
  registreCommercial: '',
  siegeSocial: '',
  tva: '',
  pays: '',
  logoName: '',
};

const REQUIRED_FIELDS = [
  { key: 'nom', label: "nom de l'entreprise" },
  { key: 'telephone', label: 'telephone' },
  { key: 'email', label: 'email' },
  { key: 'fax', label: 'fax' },
  { key: 'boitePostale', label: 'boite postale' },
  { key: 'ville', label: 'ville' },
  { key: 'pays', label: 'pays' },
  { key: 'siteWeb', label: 'site web' },
  { key: 'tva', label: 'tva' },
];

const AjoutEntreprise = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const companyId = searchParams.get('id');
  const isEditMode = Boolean(companyId);

  const [formData, setFormData] = useState(initialState);
  const [loading, setLoading] = useState(false);
  const [loadingInitial, setLoadingInitial] = useState(isEditMode);

  useEffect(() => {
    const loadCompany = async () => {
      if (!isEditMode) {
        return;
      }

      try {
        const data = await getCompanyById(companyId);
        if (!data) {
          window.alert('Entreprise introuvable.');
          navigate('/entreprise');
          return;
        }

        setFormData((prev) => ({
          ...prev,
          nom: data.nom || data.name || '',
          boitePostale: data.boitePostale || data.postalBox || '',
          telephone: data.telephone || data.phone || '',
          raisonFiscale: data.raisonFiscale || data.taxReason || '',
          fax: data.fax || '',
          capitalSocial: data.capitalSocial || data.capital || '',
          email: data.email || '',
          siret: data.siret || '',
          siteWeb: data.siteWeb || data.website || '',
          siren: data.siren || '',
          ville: data.ville || data.city || '',
          registreCommercial: data.registreCommercial || data.register || '',
          siegeSocial: data.siegeSocial || data.headquarters || '',
          tva: data.tva || data.vat || '',
          pays: data.pays || data.country || '',
          logoName: data.logoName || '',
        }));
      } catch {
        window.alert('Erreur de chargement de entreprise.');
      } finally {
        setLoadingInitial(false);
      }
    };

    loadCompany();
  }, [companyId, isEditMode, navigate]);

  const logoLabel = useMemo(() => formData.logoName || 'aucun fichier choisi', [formData.logoName]);

  const handleClose = () => {
    navigate(-1);
  };

  const onFileChange = (event) => {
    const file = event.target.files?.[0];
    setFormData((prev) => ({
      ...prev,
      logoName: file ? file.name : '',
    }));
  };

  const onChange = (field) => (event) => {
    setFormData((prev) => ({
      ...prev,
      [field]: event.target.value,
    }));
  };

  const isRequired = (field) => REQUIRED_FIELDS.some((item) => item.key === field);

  const handleSubmit = async (event) => {
    event.preventDefault();

    const missing = REQUIRED_FIELDS.filter((item) => !String(formData[item.key] || '').trim());
    if (missing.length > 0) {
      window.alert(`Champs obligatoires manquants : ${missing.map((item) => item.label).join(', ')}`);
      return;
    }

    setLoading(true);
    try {
      if (isEditMode) {
        await updateCompany(companyId, formData);
      } else {
        await createCompany(formData);
      }

      navigate('/entreprise');
    } catch {
      window.alert("Echec de l'enregistrement de l'entreprise.");
    } finally {
      setLoading(false);
    }
  };

  if (loadingInitial) {
    return (
      <div className="ajent-overlay">
        <section className="ajent-modal">
          <h2>Chargement...</h2>
        </section>
      </div>
    );
  }

  return (
    <div className="ajent-overlay">
      <section className="ajent-modal">
        <button type="button" className="ajent-close" aria-label="Fermer" onClick={handleClose}>
          <X size={34} />
        </button>

        <h2>{isEditMode ? 'modifier une entreprise' : 'ajouter une entreprise'}</h2>

        <form onSubmit={handleSubmit}>
          <div className="ajent-body">
            <div className="ajent-grid">
              <label>
                <span>Nom de l'entreprise {isRequired('nom') && <em className="required-star">*</em>}</span>
                <input type="text" value={formData.nom} onChange={onChange('nom')} required={isRequired('nom')} />
              </label>
              <label>
                <span>boite postale {isRequired('boitePostale') && <em className="required-star">*</em>}</span>
                <input type="text" value={formData.boitePostale} onChange={onChange('boitePostale')} required={isRequired('boitePostale')} />
              </label>

              <label>
                <span>numero de telephone {isRequired('telephone') && <em className="required-star">*</em>}</span>
                <input type="text" value={formData.telephone} onChange={onChange('telephone')} required={isRequired('telephone')} />
              </label>
              <label>
                <span>raison fiscale</span>
                <input type="text" value={formData.raisonFiscale} onChange={onChange('raisonFiscale')} />
              </label>

              <label>
                <span>FAX {isRequired('fax') && <em className="required-star">*</em>}</span>
                <input type="text" value={formData.fax} onChange={onChange('fax')} required={isRequired('fax')} />
              </label>
              <label>
                <span>capital social</span>
                <input type="text" value={formData.capitalSocial} onChange={onChange('capitalSocial')} />
              </label>

              <label>
                <span>adresse Email {isRequired('email') && <em className="required-star">*</em>}</span>
                <input type="email" value={formData.email} onChange={onChange('email')} required={isRequired('email')} />
              </label>
              <label>
                <span>SIRET</span>
                <input type="text" value={formData.siret} onChange={onChange('siret')} />
              </label>

              <label>
                <span>site internet {isRequired('siteWeb') && <em className="required-star">*</em>}</span>
                <input type="text" value={formData.siteWeb} onChange={onChange('siteWeb')} required={isRequired('siteWeb')} />
              </label>
              <label>
                <span>SIREN</span>
                <input type="text" value={formData.siren} onChange={onChange('siren')} />
              </label>

              <label>
                <span>ville {isRequired('ville') && <em className="required-star">*</em>}</span>
                <input type="text" value={formData.ville} onChange={onChange('ville')} required={isRequired('ville')} />
              </label>
              <label>
                <span>Registre de commerce</span>
                <input type="text" value={formData.registreCommercial} onChange={onChange('registreCommercial')} />
              </label>

              <label>
                <span>siege social</span>
                <input type="text" value={formData.siegeSocial} onChange={onChange('siegeSocial')} />
              </label>
              <label>
                <span>numero TVA {isRequired('tva') && <em className="required-star">*</em>}</span>
                <input type="text" value={formData.tva} onChange={onChange('tva')} required={isRequired('tva')} />
              </label>

              <label>
                <span>pays {isRequired('pays') && <em className="required-star">*</em>}</span>
                <input type="text" value={formData.pays} onChange={onChange('pays')} required={isRequired('pays')} />
              </label>
            </div>

            <aside className="ajent-side">
              <p>logo de l'entreprise</p>
              <div className="ajent-logo-box">
                <BriefcaseBusiness size={66} strokeWidth={1.8} />
              </div>

              <div className="ajent-file-row">
                <label className="ajent-file-btn">
                  choisir un fichier
                  <input type="file" onChange={onFileChange} />
                </label>
                <span>{logoLabel}</span>
              </div>
            </aside>
          </div>

          <div className="ajent-footer">
            <button type="submit" disabled={loading}>{loading ? 'enregistrement...' : 'enregistrer'}</button>
          </div>
        </form>
      </section>
    </div>
  );
};

export default AjoutEntreprise;
