import React from 'react';
import { createRoot } from 'react-dom/client';
import { Auth0Provider } from '@auth0/auth0-react';
import Login, { SetupPage } from './pages/Login.jsx';
import './styles.css';

const domain = import.meta.env.VITE_AUTH0_DOMAIN;
const clientId = import.meta.env.VITE_AUTH0_CLIENT_ID;
const audience = import.meta.env.VITE_AUTH0_AUDIENCE;
const organizationId = import.meta.env.VITE_AUTH0_ORGANIZATION_ID;
function App() {
  if (!domain || !clientId) return <SetupPage />;
  return <Auth0Provider domain={domain} clientId={clientId}
   authorizationParams={{
  redirect_uri: window.location.origin,
  ...(audience ? { audience } : {}),
  ...(organizationId ? { organization: organizationId } : {}),
}}
    onRedirectCallback={(appState) => window.history.replaceState({}, document.title, appState?.returnTo || '/')}
  ><Login authConfigured /></Auth0Provider>;
}

createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>);
