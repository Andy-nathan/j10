import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getAuthErrorMessage, registerAdminWithEmail, registerAdminWithGoogle } from '../services/authService';
import '../page_css/inscription.css';
import logo from '../assets/logoj10.png';

const Inscription = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Les mots de passe ne correspondent pas.');
      return;
    }

    setLoading(true);
    try {
      await registerAdminWithEmail({ name, email, password });
      navigate('/accueil');
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    setError('');
    setGoogleLoading(true);
    try {
      await registerAdminWithGoogle();
      navigate('/accueil');
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <img src={logo} alt="logo" />

        <h1 className="auth-title">Inscription</h1>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label>nom complet</label>
            <input
              type="text"
              placeholder="entrer votre nom"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>adresse mail</label>
            <input
              type="email"
              placeholder="entrer votre adresse mail"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>mot de passe</label>
            <input
              type="password"
              placeholder="entrer le mot de passe"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>confirmer le mot de passe</label>
            <input
              type="password"
              placeholder="confirmer le mot de passe"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>

          {error && <p className="form-error">{error}</p>}

          <button type="submit" className="btn-submit" disabled={loading}>
            {loading ? 'Inscription...' : "s'inscrire"}
          </button>
        </form>

        <div className="auth-divider">ou</div>

        <button type="button" className="google-btn" onClick={handleGoogleSignup} disabled={googleLoading}>
          {googleLoading ? 'Connexion Google...' : "s'inscrire avec Google"}
        </button>

        <div className="auth-link">
          vous avez deja un compte ?{' '}
          <Link to="/connexion" className="link">
            connectez-vous
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Inscription;
