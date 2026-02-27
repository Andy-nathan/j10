import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getAuthErrorMessage, loginAdminWithEmail, sendResetPassword } from '../services/authService';
import '../page_css/connexion.css';
import logo from '../assets/logoj10.png';

const Connexion = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    setLoading(true);
    try {
      await loginAdminWithEmail({ email, password });
      navigate('/accueil');
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    setError('');
    setMessage('');

    if (!email.trim()) {
      setError("Renseigne d'abord ton adresse email pour reinitialiser le mot de passe.");
      return;
    }

    try {
      await sendResetPassword(email.trim());
      setMessage('Email de reinitialisation envoye. Verifie ta boite mail.');
    } catch (err) {
      setError(getAuthErrorMessage(err));
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <img src={logo} alt="logo" />

        <h1 className="auth-title">Se Connecter</h1>

        <form onSubmit={handleSubmit} className="auth-form">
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

          <div className="remember-me">
            <input type="checkbox" id="remember" />
            <label htmlFor="remember">se souvenir de moi</label>
          </div>

          <button type="button" className="forgot-btn" onClick={handleForgotPassword}>
            mot de passe oublie ?
          </button>

          {error && <p className="form-error">{error}</p>}
          {message && <p className="form-success">{message}</p>}

          <button type="submit" className="btn-submit" disabled={loading}>
            {loading ? 'Connexion...' : 'Se connecter'}
          </button>
        </form>

        <div className="auth-link">
          vous n'avez pas de compte ?{' '}
          <Link to="/inscription" className="link">
            creez un compte
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Connexion;
