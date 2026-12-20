import { useState } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { Activity, ArrowRight, LockKeyhole, LogOut, ShieldCheck, UserRound } from 'lucide-react';

const ROLE_LABELS = { admin: 'Organization Admin', analyst: 'Investigator / Analyst', sensitive_data_viewer: 'Sensitive Data Viewer' };

export function SetupPage() {
  return <main className="page-shell"><div className="ambient ambient-one" /><div className="ambient ambient-two" />
    <header className="topbar"><a className="brand" href="#home"><span className="brand-mark"><Activity size={21} /></span><span>Mule<span className="brand-light">Radar</span></span></a><span className="secure-label"><LockKeyhole size={14} /> Secure workspace</span></header>
    <section className="welcome-card setup-card"><span className="card-icon"><ShieldCheck size={19} /></span><p className="eyebrow">AUTHENTICATION SETUP</p><h1>Connect your sign-in provider.</h1><p className="welcome-copy">The login page is ready. Add your Auth0 domain and client ID to <code>frontend/.env</code> to enable secure sign-in.</p><p className="auth-note">Follow the Auth0 setup steps in the frontend README. Do not add secrets to frontend configuration.</p></section>
    <footer className="page-footer"><span>© 2026 MuleRadar</span><span>Financial investigation workspace</span></footer>
  </main>;
}

function AuthenticatedView({ user, logout, getAccessTokenSilently }) {
  const [role, setRole] = useState('Role assigned by your organization');
  const [sensitiveViewer, setSensitiveViewer] = useState(false);
  const [roleError, setRoleError] = useState('');
  
  async function loadRole() {
    const audience = import.meta.env.VITE_AUTH0_AUDIENCE;
    const api = import.meta.env.VITE_API_BASE_URL;
    if (!audience || !api) { setRoleError('Set the API audience and backend URL to load a verified role.'); return; }
    try {
      const token = await getAccessTokenSilently({
      authorizationParams: {
                              audience,
                              scope: 'openid profile email',},});
      const response = await fetch(`${api.replace(/\/$/, '')}/api/auth/me`, { headers: { Authorization: `Bearer ${token}` } });
      if (!response.ok) throw new Error(response.status === 403 ? 'Your organization role does not allow this action.' : 'Could not verify your role with the backend.');
      const identity = await response.json();
      const key = identity.roles?.[0];
      setRole(ROLE_LABELS[key] || 'No assigned MuleRadar role');
      setSensitiveViewer(identity.permissions?.includes('transactions:amounts:read') === true);
      setRoleError('');
    } catch (err) { setRoleError(err.message || 'Role verification failed.'); }
  }
  return <main className="page-shell"><div className="ambient ambient-one" /><div className="ambient ambient-two" />
    <header className="topbar"><a className="brand" href="#home"><span className="brand-mark"><Activity size={21} /></span><span>Mule<span className="brand-light">Radar</span></span></a><button className="logout-button" onClick={() => logout({ logoutParams: { returnTo: window.location.origin } })}><LogOut size={15} /> Sign out</button></header>
    <section className="welcome-card"><span className="card-icon"><ShieldCheck size={19} /></span><p className="eyebrow">SECURE WORKSPACE</p><h1>You're signed in.</h1><p className="welcome-copy">Welcome, {user?.name || user?.email || 'MuleRadar user'}.</p>
      <div className="account-details"><span><UserRound size={15} /> {user?.email}</span><span><LockKeyhole size={15} /> {role}</span></div>
      <button className="submit-button role-button" onClick={loadRole}>Load organization role <ArrowRight size={16} /></button>
      {roleError && <div className="notice error-notice" role="alert">{roleError}</div>}
      {sensitiveViewer && <div className="notice sensitive-notice"><strong>Sensitive Data Viewer role detected.</strong><br />The live application must still ask FastAPI to authorize protected data.</div>}
      <p className="auth-note">Role display is for the interface only. Backend authorization is required to protect data.</p>
    </section><footer className="page-footer"><span>© 2026 MuleRadar</span><span>Financial investigation workspace</span></footer>
  </main>;
}

export default function Login({ authConfigured }) {
  const { loginWithRedirect, isAuthenticated, isLoading, error, user, logout, getAccessTokenSilently } = useAuth0();
  const [organization, setOrganization] = useState('');
  const [email, setEmail] = useState('');
  const [notice, setNotice] = useState('');
  if (isLoading) return <main className="page-shell loading-state"><div className="loader" /><p>Checking your secure session…</p></main>;
  if (isAuthenticated) return <AuthenticatedView user={user} logout={logout} getAccessTokenSilently={getAccessTokenSilently} />;

async function handleSubmit(event) {
  event.preventDefault();
  setNotice('');

  const organizationId = import.meta.env.VITE_AUTH0_ORGANIZATION_ID;
  const audience = import.meta.env.VITE_AUTH0_AUDIENCE;

  if (!organizationId || !audience) {
    setNotice('Organisation ID or API audience is not configured.');
    return;
  }

  try {
    await loginWithRedirect({
      authorizationParams: {
        organization: organizationId,
        audience: audience,
        scope: 'openid profile email',
        login_hint: email,
      },
      appState: { returnTo: '/' },
    });
  } catch (err) {
    setNotice(err.message || 'Unable to initiate secure sign-in.');
  }
}

  return <main className="page-shell">
    <div className="ambient ambient-one" /><div className="ambient ambient-two" />
    <header className="topbar"><a className="brand" href="#home" aria-label="MuleRadar home"><span className="brand-mark"><Activity size={21} strokeWidth={2.5} /></span><span>Mule<span className="brand-light">Radar</span></span></a><span className="secure-label"><LockKeyhole size={14} /> Secure workspace</span></header>
    <section className="content-grid">
      <div className="intro-panel"><div className="eyebrow"><span /> FINANCIAL NETWORK INTELLIGENCE</div><h1>See the connections<br /><span>behind the transactions.</span></h1><p className="intro-copy">A secure workspace for investigating suspicious money movement across account networks.</p>
        <div className="network-art" aria-hidden="true"><div className="network-glow" /><svg viewBox="0 0 520 300" role="presentation"><g className="network-lines"><path d="M84 150 195 88 285 143 397 74M84 150 174 225 285 143 372 228 397 74M195 88 205 30 397 74M285 143 330 35M174 225 90 270 372 228" /></g><g className="network-dots"><circle cx="84" cy="150" r="11" /><circle cx="195" cy="88" r="8" /><circle cx="285" cy="143" r="14" className="dot-focus" /><circle cx="397" cy="74" r="10" /><circle cx="174" cy="225" r="9" /><circle cx="372" cy="228" r="11" /><circle cx="205" cy="30" r="6" /><circle cx="330" cy="35" r="7" /><circle cx="90" cy="270" r="6" /></g><circle className="ring" cx="285" cy="143" r="28" /></svg><div className="art-caption"><span className="caption-pulse" /> Connected activity, made visible</div></div>
        <div className="trust-note"><ShieldCheck size={17} /> Access is managed by your organization</div>
      </div>
      <div className="login-card"><div className="card-topline"><span className="card-icon"><LockKeyhole size={18} /></span><span className="prototype-badge">{authConfigured ? 'AUTH0 SIGN-IN' : 'SETUP REQUIRED'}</span></div>
        <div className="form-heading"><h2>Welcome back</h2><p>Continue with your organization account.</p></div>
        {!authConfigured && <div className="notice setup-notice">Add your Auth0 domain and client ID to <code>frontend/.env</code> to enable sign-in. See the frontend README.</div>}
        {error && <div className="notice error-notice" role="alert">Sign-in could not be completed. Check the Auth0 application settings and try again.</div>}
        <form onSubmit={handleSubmit}>
          <label htmlFor="organization">Organization</label><div className="input-wrap"><input id="organization" name="organization" autoComplete="organization" placeholder="Bank or organization name" value={organization} onChange={(e) => setOrganization(e.target.value)} required /></div>
          <label htmlFor="email">Work email</label><div className="input-wrap"><input id="email" name="email" type="email" autoComplete="username" placeholder="you@organization.com" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
          <div className="sso-explainer"><ShieldCheck size={15} /> Password and MFA are handled by Auth0 or your organization's identity provider.</div>
          <button className="submit-button" type="submit" disabled={!authConfigured}>Continue to secure sign in <ArrowRight size={17} /></button>
        </form>
        {notice && <div className="notice" role="status">{notice}</div>}
        <p className="request-access">New organization? <button className="text-button" type="button" onClick={() => setNotice('Organization onboarding must be approved by a MuleRadar administrator.')}>Request access</button></p>
        <div className="card-footer"><LockKeyhole size={13} /> Roles are assigned by your organization administrator.</div>
      </div>
    </section><footer className="page-footer"><span>© 2026 MuleRadar</span><span>Financial investigation workspace</span></footer>
  </main>;
}
