import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpRight, CircleDashed, LogOut, UserRound } from 'lucide-react';
import { logoutAdmin } from '../services/authService';
import '../page_css/accueil.css';

const DEFAULT_DASHBOARD_DATA = {
  overview: {
    stats: [
      { label: "nombre d'entreprises", value: 6 },
      { label: 'nombre de clients', value: 18 },
      { label: 'nombre de factures', value: 26 },
      { label: 'Factures soldees', value: 18 },
      { label: 'Factures en attentes', value: 8 },
    ],
    indicators: {
      followUpSuccessRate: 85,
      latePaymentRate: 35,
    },
    paymentTrend: [10, 15, 45, 60, 12, 24, 66, 85],
    invoiceStatus: {
      paid: 52.1,
      pending: 22.8,
      late: 13.9,
    },
  },
  byCompany: [
    { name: 'AFG BANK', clients: 3, paid: 2, remaining: 1, percent: 67 },
    { name: 'AFG BANK', clients: 3, paid: 2, remaining: 1, percent: 67 },
    { name: 'AFG BANK', clients: 3, paid: 2, remaining: 1, percent: 67, accent: true },
    { name: 'AFG BANK', clients: 3, paid: 2, remaining: 1, percent: 67 },
  ],
  byClient: [
    { name: 'orange', invoices: 3, paid: 2, pending: 1, percent: 67 },
    { name: 'orange', invoices: 3, paid: 2, pending: 1, percent: 67 },
    { name: 'orange', invoices: 3, paid: 2, pending: 1, percent: 67 },
  ],
};

const API_URL = process.env.REACT_APP_DASHBOARD_API || '/api/dashboard';

const coerceNumber = (value, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const normalizeDashboardData = (raw) => {
  const safe = raw || {};

  const stats = Array.isArray(safe?.overview?.stats)
    ? safe.overview.stats.map((s) => ({
        label: s?.label || '-',
        value: coerceNumber(s?.value),
      }))
    : DEFAULT_DASHBOARD_DATA.overview.stats;

  const paymentTrend = Array.isArray(safe?.overview?.paymentTrend)
    ? safe.overview.paymentTrend.map((v) => coerceNumber(v))
    : DEFAULT_DASHBOARD_DATA.overview.paymentTrend;

  const byCompany = Array.isArray(safe?.byCompany)
    ? safe.byCompany.map((item) => ({
        name: item?.name || '-',
        clients: coerceNumber(item?.clients),
        paid: coerceNumber(item?.paid),
        remaining: coerceNumber(item?.remaining),
        percent: coerceNumber(item?.percent),
        accent: Boolean(item?.accent),
      }))
    : DEFAULT_DASHBOARD_DATA.byCompany;

  const byClient = Array.isArray(safe?.byClient)
    ? safe.byClient.map((item) => ({
        name: item?.name || '-',
        invoices: coerceNumber(item?.invoices),
        paid: coerceNumber(item?.paid),
        pending: coerceNumber(item?.pending),
        percent: coerceNumber(item?.percent),
      }))
    : DEFAULT_DASHBOARD_DATA.byClient;

  return {
    overview: {
      stats,
      indicators: {
        followUpSuccessRate: coerceNumber(
          safe?.overview?.indicators?.followUpSuccessRate,
          DEFAULT_DASHBOARD_DATA.overview.indicators.followUpSuccessRate,
        ),
        latePaymentRate: coerceNumber(
          safe?.overview?.indicators?.latePaymentRate,
          DEFAULT_DASHBOARD_DATA.overview.indicators.latePaymentRate,
        ),
      },
      paymentTrend,
      invoiceStatus: {
        paid: coerceNumber(safe?.overview?.invoiceStatus?.paid, DEFAULT_DASHBOARD_DATA.overview.invoiceStatus.paid),
        pending: coerceNumber(
          safe?.overview?.invoiceStatus?.pending,
          DEFAULT_DASHBOARD_DATA.overview.invoiceStatus.pending,
        ),
        late: coerceNumber(safe?.overview?.invoiceStatus?.late, DEFAULT_DASHBOARD_DATA.overview.invoiceStatus.late),
      },
    },
    byCompany,
    byClient,
  };
};

const months = ['janv', 'FEV', 'MAR', 'AVR', 'MAI', 'JUIN', 'JUIL', 'AOUT'];

const tabList = [
  { key: 'overview', label: "vue d'ensemble" },
  { key: 'company', label: 'par entreprise' },
  { key: 'client', label: 'par client' },
];

const Accueil = () => {
  const navigate = useNavigate();
  const adminMenuRef = useRef(null);

  const [activeTab, setActiveTab] = useState('overview');
  const [dashboardData, setDashboardData] = useState(DEFAULT_DASHBOARD_DATA);
  const [adminMenuOpen, setAdminMenuOpen] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    const loadDashboard = async () => {
      try {
        const response = await fetch(API_URL, { signal: controller.signal });
        if (!response.ok) {
          return;
        }

        const payload = await response.json();
        setDashboardData(normalizeDashboardData(payload));
      } catch {
        // Keep default data. When API/database is ready, payload will override this state.
      }
    };

    loadDashboard();

    return () => controller.abort();
  }, []);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (!adminMenuRef.current?.contains(event.target)) {
        setAdminMenuOpen(false);
      }
    };

    if (adminMenuOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
    }

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, [adminMenuOpen]);

  const trendPoints = useMemo(() => {
    const trend = dashboardData.overview.paymentTrend;
    if (!trend.length) {
      return '';
    }

    return trend
      .map((value, index) => {
        const x = (index / (trend.length - 1 || 1)) * 100;
        const y = 100 - Math.min(100, Math.max(0, value));
        return `${x.toFixed(1)}% ${y.toFixed(1)}%`;
      })
      .join(', ');
  }, [dashboardData.overview.paymentTrend]);

  const handleLogout = async () => {
    await logoutAdmin();
    navigate('/connexion', { replace: true });
  };

  const status = dashboardData.overview.invoiceStatus;
  const donutStyle = {
    background: `conic-gradient(#60d67e 0 ${status.paid}%, #ff962f ${status.paid}% ${status.paid + status.pending}%, #ff4545 ${status.paid + status.pending}% 100%)`,
  };

  return (
    <div className="new-accueil-page">
      <header className="new-accueil-header">
        <div>
          <h1>Tableau de bord</h1>
          <p>Centre de commande</p>
        </div>

        <div className="new-accueil-user" ref={adminMenuRef}>
          <button type="button" className="admin-trigger" onClick={() => setAdminMenuOpen((prev) => !prev)}>
            <div className="new-accueil-avatar">
              <UserRound size={18} />
            </div>
            <span>admin</span>
          </button>

          {adminMenuOpen && (
            <div className="admin-menu">
              <button type="button" className="admin-menu-item" onClick={handleLogout}>
                <LogOut size={14} />
                <span>Se deconnecter</span>
              </button>
            </div>
          )}
        </div>
      </header>

      <div className="new-accueil-tabs">
        {tabList.map((tab) => {
          const isActive =
            (tab.key === 'overview' && activeTab === 'overview') ||
            (tab.key === 'company' && activeTab === 'company') ||
            (tab.key === 'client' && activeTab === 'client');

          return (
            <button
              key={tab.key}
              type="button"
              className={`tab-btn ${isActive ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.key)}
            >
              {tab.key === 'overview' && <CircleDashed size={14} />}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === 'overview' && (
        <>
          <section className="new-overview-stats">
            {dashboardData.overview.stats.map((stat) => (
              <article className="overview-stat-card" key={`${stat.label}-${stat.value}`}>
                <strong>{String(stat.value).padStart(2, '0')}</strong>
                <p>{stat.label}</p>
              </article>
            ))}
          </section>

          <section className="new-overview-indicators">
            <h3>indicateurs cles</h3>
            <div className="indicators-grid">
              <article className="indicator-card left">
                <div className="indicator-title">
                  <ArrowUpRight size={24} />
                  <span>taux de reussite des relances</span>
                </div>
                <strong className="blue">{dashboardData.overview.indicators.followUpSuccessRate}%</strong>
              </article>

              <article className="indicator-card right">
                <div className="indicator-title only-text">
                  <span>taux de payements en retard</span>
                </div>
                <strong className="orange">{dashboardData.overview.indicators.latePaymentRate}%</strong>
              </article>
            </div>
          </section>

          <section className="new-overview-bottom">
            <article className="bottom-card trend">
              <h4>tendances de payements</h4>
              <div className="trend-area">
                <div className="trend-fill" style={{ clipPath: `polygon(0% 100%, ${trendPoints}, 100% 100%)` }}></div>
                <div className="trend-grid-lines"></div>
              </div>
              <div className="trend-months">
                {months.map((m) => (
                  <span key={m}>{m}</span>
                ))}
              </div>
            </article>

            <article className="bottom-card status">
              <h4>Statut des factures</h4>
              <div className="status-row">
                <div className="status-donut" style={donutStyle}></div>
                <div className="status-legend">
                  <div><span className="dot paid"></span> payees <b>{status.paid}%</b></div>
                  <div><span className="dot pending"></span> en attente <b>{status.pending}%</b></div>
                  <div><span className="dot late"></span> en retard <b>{status.late}%</b></div>
                </div>
              </div>
            </article>
          </section>
        </>
      )}

      {activeTab === 'company' && (
        <section className="list-section">
          <h3>statistiques des entreprises</h3>
          <div className="list-stack">
            {dashboardData.byCompany.map((item, index) => {
              const green = Math.min(100, Math.max(0, (item.paid / Math.max(1, item.clients)) * 100));
              const orange = 100 - green;

              return (
                <article className="progress-card" key={`${item.name}-${index}`}>
                  <div className="progress-head">
                    <strong>{item.name}</strong>
                    <span className="percent-chip">{item.percent}%</span>
                  </div>

                  <div className="progress-meta">
                    <span>{String(item.clients).padStart(2, '0')} clients</span>
                    <span className="ok">{String(item.paid).padStart(2, '0')} soldes</span>
                    <span className="warn">{String(item.remaining).padStart(2, '0')} restant</span>
                  </div>

                  <div className="progress-bar">
                    <span className="bar-green" style={{ width: `${green}%` }}></span>
                    <span className={`bar-orange ${item.accent ? 'accent' : ''}`} style={{ width: `${orange}%` }}></span>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {activeTab === 'client' && (
        <section className="list-section">
          <h3>statistiques clients</h3>
          <div className="list-stack">
            {dashboardData.byClient.map((item, index) => {
              const green = Math.min(100, Math.max(0, (item.paid / Math.max(1, item.invoices)) * 100));
              const orange = 100 - green;

              return (
                <article className="progress-card" key={`${item.name}-${index}`}>
                  <div className="progress-head">
                    <strong>{item.name}</strong>
                    <span className="percent-chip">{item.percent}%</span>
                  </div>

                  <div className="progress-meta">
                    <span>{String(item.invoices).padStart(2, '0')} factures</span>
                    <span className="ok">{String(item.paid).padStart(2, '0')} payees</span>
                    <span className="warn">{String(item.pending).padStart(2, '0')} en attente</span>
                  </div>

                  <div className="progress-bar">
                    <span className="bar-green" style={{ width: `${green}%` }}></span>
                    <span className="bar-orange" style={{ width: `${orange}%` }}></span>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};

export default Accueil;

