import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../config/firebase';
import { getAdminProfile } from '../services/authService';

const RequireAdminAuth = ({ children }) => {
  const [loading, setLoading] = useState(true);
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setAllowed(false);
        setLoading(false);
        return;
      }

      try {
        const adminProfile = await getAdminProfile(user.uid);
        setAllowed(Boolean(adminProfile?.role === 'admin'));
      } catch {
        setAllowed(false);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return <div style={{ padding: '24px' }}>Chargement...</div>;
  }

  if (!allowed) {
    return <Navigate to="/connexion" replace />;
  }

  return children;
};

export default RequireAdminAuth;
