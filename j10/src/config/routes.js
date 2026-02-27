import { Routes, Route, Navigate } from 'react-router-dom';
import Connexion from '../pages/connexion.js';
import Inscription from '../pages/inscription.js';
import Accueil from '../pages/accueil.js';
import AdminLayout from '../pages/admin.js';
import Entreprise from '../pages/entreprise.js';
import Utilisateur from '../pages/utilisateur.js';
import AjoutEntreprise from '../pages/ajoutEntreprise.js';
import AjoutUtilisateur from '../pages/ajoutUtilisateur.js';
import RequireAdminAuth from '../components/RequireAdminAuth.js';

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/connexion" element={<Connexion />} />
      <Route path="/inscription" element={<Inscription />} />

      <Route
        element={(
          <RequireAdminAuth>
            <AdminLayout />
          </RequireAdminAuth>
        )}
      >
        <Route path="/accueil" element={<Accueil />} />
        <Route path="/entreprise" element={<Entreprise />} />
        <Route path="/utilisateur" element={<Utilisateur />} />
        <Route path="/ajoutEntreprise" element={<AjoutEntreprise />} />
        <Route path="/ajoutUtilisateur" element={<AjoutUtilisateur />} />
      </Route>

      <Route path="*" element={<Navigate to="/connexion" replace />} />
    </Routes>
  );
};

export default AppRoutes;
