# MuleRadar Frontend

React sign-in frontend with Auth0 Universal Login integration. The app does not handle or store user passwords. When Auth0 configuration is absent, the page explains setup is required and disables sign-in.

## Auth0 setup

1. Create an Auth0 **Single Page Application** and an Auth0 **API** with identifier `https://api.muleradar.local` (or choose another audience and use it in both `.env` files).
2. In the SPA settings, add `http://localhost:5173` as an allowed callback URL, logout URL, and web origin. Enable Organizations and configure its login behavior.
3. Copy `.env.example` to `.env` and fill in the Auth0 domain and client ID. These are public SPA settings; never put an Auth0 client secret in frontend variables.
4. Add an Auth0 Organization for each approved institution and add only its approved members. The organization field is sent to Auth0 as the organization identifier; Auth0 membership must be enabled and required for sign-in.
5. Configure MFA and any bank enterprise SSO connection in Auth0. Bank SSO requires the organization’s identity-provider configuration and approval.
6. Create Auth0 roles with these exact names: `admin`, `analyst`, and `sensitive_data_viewer`. Assign them through an authorized administrator; users do not select their own role.
7. Create a Post Login Action and add this code to put assigned roles in a namespaced access-token claim:

   ```js
   exports.onExecutePostLogin = async (event, api) => {
     const roles = event.authorization?.roles || [];
     api.accessToken.setCustomClaim('https://muleradar.app/roles', roles);
   };
   ```

8. Copy `backend/.env.example` to `backend/.env`, set the same Auth0 domain and API audience, then install and run the API using the backend README.

The frontend requests a token for the configured API and loads the verified role from `/api/auth/me`. FastAPI validates token signature, issuer, audience, expiry, organization membership claim, and the allowlisted role claim. Its example authorization endpoints enforce permissions for uploads, investigation reads, sensitive amount access, and user management. Data routes must apply the token's `organization_id` to every database query to prevent cross-organization access.

## Start locally

```powershell
npm install
npm run dev
```

The app uses in-memory token caching. No password is collected by the MuleRadar page; the sign-in continues on Auth0 Universal Login.
