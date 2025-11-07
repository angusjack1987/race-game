# Yahoo Fantasy NBA Sync

Simple Node app to authenticate with Yahoo, fetch all rostered players across teams and available players in a league, and download as CSV.

## Setup

1. Create a Yahoo Developer app:
   - Go to `https://developer.yahoo.com/apps/create/`
   - App Type: Installed Application
   - Redirect URI: `http://localhost:8080/auth/callback`
   - Permissions: Fantasy Sports (Read)
   - Copy your Client ID and Client Secret

2. Create `.env` in project root with:

```
PORT=8080
SESSION_SECRET=replace_me
YAHOO_CLIENT_ID=your_client_id
YAHOO_CLIENT_SECRET=your_client_secret
YAHOO_REDIRECT_URI=http://localhost:8080/auth/callback
```

3. Install and run:

```bash
npm install
npm run dev
```

Open `http://localhost:8080` and sign in, enter your League Key (e.g. `nba.l.12345`), click Sync, then Download CSV.

## Notes
- Uses OAuth2 with `simple-oauth2` and Yahoo Fantasy v2 endpoints.
- Free agents fetched via league players status=A with pagination.
- CSV columns: `league_key, player_id, name, team, positions, rostered_by, availability`.

