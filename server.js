'use strict';

const dotenv = require('dotenv');

const express = require('express');
const session = require('express-session');
const axios = require('axios');
const fs = require('fs');
const path = require('path');
const { stringify } = require('csv-stringify/sync');
const { AuthorizationCode } = require('simple-oauth2');
const https = require('https');

// Load env from env.env if present, else fallback to .env
const envPath = fs.existsSync(path.join(__dirname, 'env.env'))
  ? path.join(__dirname, 'env.env')
  : path.join(__dirname, '.env');
dotenv.config({ path: envPath });
console.log('Env loaded from:', envPath);
console.log('Env keys present:', {
  YAHOO_CLIENT_ID: !!process.env.YAHOO_CLIENT_ID,
  YAHOO_CLIENT_SECRET: !!process.env.YAHOO_CLIENT_SECRET,
  YAHOO_REDIRECT_URI: !!process.env.YAHOO_REDIRECT_URI,
});

const app = express();
const PORT = process.env.PORT || 8080;
const HTTPS_PORT = process.env.HTTPS_PORT || 8443;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'dev_secret_change_me',
    resave: false,
    saveUninitialized: false,
  })
);

app.use(express.static(path.join(__dirname, 'public')));

function ensureEnvOrThrow() {
  const required = [
    'YAHOO_CLIENT_ID',
    'YAHOO_CLIENT_SECRET',
    'YAHOO_REDIRECT_URI',
  ];
  const missing = required.filter((k) => !process.env[k]);
  if (missing.length) {
    throw new Error(
      `Missing required env vars: ${missing.join(', ')}. See .env.example`
    );
  }
}

const oauth2 = new AuthorizationCode({
  client: {
    id: process.env.YAHOO_CLIENT_ID,
    secret: process.env.YAHOO_CLIENT_SECRET,
  },
  auth: {
    tokenHost: 'https://api.login.yahoo.com',
    tokenPath: '/oauth2/get_token',
    authorizePath: '/oauth2/request_auth',
  },
  options: {
    authorizationMethod: 'body',
  },
});

function buildAuthUrl(req) {
  const state = Math.random().toString(36).slice(2);
  req.session.oauth_state = state;
  return oauth2.authorizeURL({
    redirect_uri: process.env.YAHOO_REDIRECT_URI,
    scope: 'fspt-r',
    state,
    response_type: 'code',
  });
}

async function getValidAccessToken(req) {
  const tokenData = req.session.token;
  if (!tokenData) {
    const err = new Error('Unauthorized');
    err.status = 401;
    throw err;
  }
  let token = oauth2.createToken(tokenData);
  if (token.expired()) {
    token = await token.refresh();
    req.session.token = token.token;
  }
  return token.token.access_token;
}

// Auth routes
app.get('/auth/login', (req, res) => {
  try {
    ensureEnvOrThrow();
    const url = buildAuthUrl(req);
    res.redirect(url);
  } catch (e) {
    res.status(500).send(String(e.message || e));
  }
});

app.get('/auth/logout', (req, res) => {
  req.session.destroy(() => res.redirect('/'));
});

app.get('/auth/callback', async (req, res) => {
  const { code, state } = req.query;
  if (!code) return res.status(400).send('Missing code');
  if (!state || state !== req.session.oauth_state)
    return res.status(400).send('Invalid state');

  try {
    const tokenParams = {
      code,
      redirect_uri: process.env.YAHOO_REDIRECT_URI,
      grant_type: 'authorization_code',
    };
    const accessToken = await oauth2.getToken(tokenParams);
    req.session.token = accessToken.token || accessToken;
    res.redirect('/');
  } catch (e) {
    const detail = e.response?.data || e.message || e;
    console.error('OAuth callback error:', detail);
    res.status(500).send('Authentication failed');
  }
});

// Session status
app.get('/api/session', (req, res) => {
  res.json({ authenticated: !!req.session.token });
});

function valuesFromYahooMap(obj) {
  if (!obj || typeof obj !== 'object') return [];
  const keys = Object.keys(obj).filter((k) => k !== 'count');
  return keys.map((k) => obj[k]);
}

function findFieldInArrayNode(arr, field) {
  if (!Array.isArray(arr)) return undefined;
  for (const item of arr) {
    if (item && typeof item === 'object') {
      if (field in item) return item[field];
      for (const k of Object.keys(item)) {
        const v = item[k];
        if (v && typeof v === 'object' && field in v) return v[field];
      }
    }
  }
  return undefined;
}

function normalizePlayer(playerNode) {
  function toEntryArray(node) {
    let n = node;
    if (!Array.isArray(n)) n = n?.player || [];
    // Unwrap nested arrays until elements are objects
    while (Array.isArray(n) && n.length && Array.isArray(n[0])) {
      n = n[0];
    }
    return Array.isArray(n) ? n : [];
  }

  const entries = toEntryArray(playerNode);
  const flat = {};
  for (const entry of entries) {
    if (entry && typeof entry === 'object' && !Array.isArray(entry)) {
      const keys = Object.keys(entry);
      for (const k of keys) flat[k] = entry[k];
    }
  }

  const nameNode = flat.name || {};
  const nameFull = nameNode.full || [nameNode.first, nameNode.last].filter(Boolean).join(' ');
  const positions = (() => {
    const posItems = valuesFromYahooMap(flat.eligible_positions);
    const list = posItems.map((p) => p.position).filter(Boolean);
    return list.length ? list.join('/') : flat.display_position;
  })();

  return {
    player_id: flat.player_id || flat.player_key?.split('.').pop(),
    name: nameFull,
    team: flat.editorial_team_abbr,
    team_full: flat.editorial_team_full_name,
    display_position: flat.display_position,
    eligible_positions: positions,
    status: flat.status_full || flat.status,
    uniform_number: flat.uniform_number,
    ownership: expandYahooMap(flat.ownership),
    percent_owned: flat.percent_owned,
  };
}

function extractPlayerNodes(playersObj) {
  const items = valuesFromYahooMap(playersObj);
  const results = [];
  for (const item of items) {
    if (!item) continue;
    if (Array.isArray(item)) {
      // Some responses already provide the raw player array
      results.push(item);
      continue;
    }
    if (item.player) {
      results.push(item.player);
    }
  }
  return results;
}

function expandYahooMap(node) {
  if (!node || typeof node !== 'object') return {};
  // If already a simple object, try to unwrap map-style fields
  const mapVals = valuesFromYahooMap(node);
  if (!mapVals.length) return node;
  const out = {};
  for (const v of mapVals) {
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      for (const k of Object.keys(v)) out[k] = v[k];
    }
  }
  return out;
}

async function fetchLeagueRosters(leagueKey, accessToken) {
  const url = `https://fantasysports.yahooapis.com/fantasy/v2/league/${encodeURIComponent(
    leagueKey
  )}/teams;out=roster?format=json`;
  const { data } = await axios.get(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  const league = data?.fantasy_content?.league;
  const teamsObj = Array.isArray(league)
    ? (league.find((v) => v && v.teams) || {}).teams || league?.[1]?.teams
    : league?.teams;
  const teamsArr = valuesFromYahooMap(teamsObj);
  const rows = [];
  const playerKeys = [];

  let loggedSample = false;
  for (const t of teamsArr) {
    const teamArr = t.team;
    const teamName =
      findFieldInArrayNode(teamArr, 'name') ||
      findFieldInArrayNode(teamArr?.[0], 'name') ||
      'Unknown Team';
    const rosterObj =
      teamArr?.find((x) => x?.roster)?.roster?.[0]?.players ||
      t?.roster?.[0]?.players ||
      t?.roster?.players;
    const playerNodes = extractPlayerNodes(rosterObj);
    for (const pNode of playerNodes) {
      if (!loggedSample) {
        try {
          console.log('Sample roster player node:', JSON.stringify(pNode).slice(0, 800));
          const normalizedSample = normalizePlayer(pNode);
          console.log('Sample normalized player:', normalizedSample);
        } catch (_) {}
        loggedSample = true;
      }
      const player = normalizePlayer(pNode);
      if (player.player_id) playerKeys.push(`$${leagueKey.split('.')[0]}.p.${player.player_id}`.replace('$', ''));
      rows.push({
        league_key: leagueKey,
        player_id: player.player_id || '',
        name: player.name || '',
        team: player.team || '',
        team_full: player.team_full || '',
        positions: player.eligible_positions || player.display_position || '',
        display_position: player.display_position || '',
        status: player.status || '',
        uniform_number: player.uniform_number || '',
        percent_owned: player.percent_owned || '',
        ownership_type: player.ownership?.ownership_type || '',
        waiver_date: player.ownership?.waiver_date || '',
        waiver_priority: player.ownership?.waiver_priority || '',
        rostered_by: teamName,
        availability: 'Rostered',
      });
    }
  }
  return { rows, playerKeys };
}

async function fetchAvailablePlayers(leagueKey, accessToken) {
  const rows = [];
  const playerKeys = [];
  const pageSize = 25;
  for (let start = 0; start < 2000; start += pageSize) {
    const url = `https://fantasysports.yahooapis.com/fantasy/v2/league/${encodeURIComponent(
      leagueKey
    )}/players;status=A;sort=OR;start=${start};count=${pageSize}?format=json`;
    const { data } = await axios.get(url, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    const league = data?.fantasy_content?.league;
    const playersObj = Array.isArray(league)
      ? (league.find((v) => v && v.players) || {}).players || league?.[1]?.players
      : data?.fantasy_content?.players;
    const playerNodes = extractPlayerNodes(playersObj);
    if (!playerNodes.length) break;

    for (const pNode of playerNodes) {
      const player = normalizePlayer(pNode);
      if (player.player_id) playerKeys.push(`$${leagueKey.split('.')[0]}.p.${player.player_id}`.replace('$', ''));
      rows.push({
        league_key: leagueKey,
        player_id: player.player_id || '',
        name: player.name || '',
        team: player.team || '',
        team_full: player.team_full || '',
        positions: player.eligible_positions || player.display_position || '',
        display_position: player.display_position || '',
        status: player.status || '',
        uniform_number: player.uniform_number || '',
        percent_owned: player.percent_owned || '',
        ownership_type: player.ownership?.ownership_type || '',
        waiver_date: player.ownership?.waiver_date || '',
        waiver_priority: player.ownership?.waiver_priority || '',
        rostered_by: 'Free Agent',
        availability: 'Available',
      });
    }

    if (playerNodes.length < pageSize) break;
  }
  return { rows, playerKeys };
}

function chunkArray(arr, size) {
  const out = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

async function fetchOwnershipForPlayers(leagueKey, accessToken, playerKeys) {
  const unique = Array.from(new Set(playerKeys)).filter(Boolean);
  const batches = chunkArray(unique, 25);
  const map = new Map();
  for (const keys of batches) {
    const keysParam = keys.join(',');
    const url = `https://fantasysports.yahooapis.com/fantasy/v2/league/${encodeURIComponent(
      leagueKey
    )}/players;player_keys=${keysParam};out=ownership,percent_owned?format=json`;
    const { data } = await axios.get(url, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const league = data?.fantasy_content?.league;
    const playersObj = Array.isArray(league)
      ? (league.find((v) => v && v.players) || {}).players || league?.[1]?.players
      : data?.fantasy_content?.players;
    const playerNodes = extractPlayerNodes(playersObj);
    for (const p of playerNodes) {
      const entries = Array.isArray(p) ? p : p?.player || [];
      const flat = {};
      for (const e of entries) {
        if (e && typeof e === 'object' && !Array.isArray(e)) {
          for (const k of Object.keys(e)) flat[k] = e[k];
        }
      }
      const pid = flat.player_id || flat.player_key?.split('.').pop();
      const ownership = expandYahooMap(flat.ownership);
      const percentOwned = typeof flat.percent_owned === 'object' ? flat.percent_owned?.value : flat.percent_owned;
      if (pid) map.set(String(pid), {
        percent_owned: percentOwned,
        ownership_type: ownership?.ownership_type,
        waiver_date: ownership?.waiver_date,
        waiver_priority: ownership?.waiver_priority,
      });
    }
    if (map.size === 0) {
      try { console.log('Ownership fetch returned no data for keys batch:', keysParam.slice(0, 200)); } catch (_) {}
    }
  }
  return map;
}

async function getCurrentNbaGameKey(accessToken) {
  const url = 'https://fantasysports.yahooapis.com/fantasy/v2/game/nba?format=json';
  const { data } = await axios.get(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  const game = data?.fantasy_content?.game;
  if (Array.isArray(game)) {
    const gameNode = game.find((g) => g && g.game_key) || game?.[0];
    const key = gameNode?.game_key || game?.[1]?.game_key;
    if (key) return String(key);
  }
  return undefined;
}

async function resolveLeagueKey(leagueKeyRaw, accessToken) {
  if (!leagueKeyRaw) return leagueKeyRaw;
  const trimmed = leagueKeyRaw.trim();

  // If it's a full key already
  if (/^\d+\.l\.\d+$/i.test(trimmed) || /^nba\.l\.\d+$/i.test(trimmed)) {
    return trimmed.toLowerCase();
  }

  // If it's just a URL, try to extract the numeric league id
  try {
    const url = new URL(trimmed);
    const maybeId = url.pathname.split('/').filter(Boolean).pop();
    if (maybeId && /^\d+$/.test(maybeId)) {
      const gameKey = await getCurrentNbaGameKey(accessToken);
      if (gameKey) return `${gameKey}.l.${maybeId}`;
    }
  } catch (_) {
    // not a URL, continue
  }

  // If it's only digits, assume it's a league id for current NBA season
  if (/^\d+$/.test(trimmed)) {
    const gameKey = await getCurrentNbaGameKey(accessToken);
    if (gameKey) return `${gameKey}.l.${trimmed}`;
  }

  return trimmed;
}

app.post('/api/sync', async (req, res) => {
  const leagueKeyInput = (req.body.league_key || req.query.league_key || '').trim();
  if (!leagueKeyInput) return res.status(400).json({ error: 'league_key required' });

  try {
    const token = await getValidAccessToken(req);
    const leagueKey = await resolveLeagueKey(leagueKeyInput, token);
    const [rosteredRes, availableRes] = await Promise.all([
      fetchLeagueRosters(leagueKey, token),
      fetchAvailablePlayers(leagueKey, token),
    ]);
    const rows = [...rosteredRes.rows, ...availableRes.rows];

    // Enrich with ownership fields
    const ownershipMap = await fetchOwnershipForPlayers(
      leagueKey,
      token,
      [...rosteredRes.playerKeys, ...availableRes.playerKeys]
    );
    for (const r of rows) {
      const m = ownershipMap.get(String(r.player_id));
      if (m) {
        if (!r.percent_owned) r.percent_owned = m.percent_owned || '';
        if (!r.ownership_type) r.ownership_type = m.ownership_type || '';
        if (!r.waiver_date) r.waiver_date = m.waiver_date || '';
        if (!r.waiver_priority) r.waiver_priority = m.waiver_priority || '';
      }
    }
    req.session.lastSync = { leagueKey, at: Date.now(), rows };
    res.json({ count: rows.length, leagueKey, input: leagueKeyInput });
  } catch (e) {
    const detail = e.response?.data || e.message || e;
    console.error('Sync error:', detail);
    const status = e.status || 500;
    res.status(status).json({ error: 'Sync failed' });
  }
});

app.get('/api/download', (req, res) => {
  const sync = req.session.lastSync;
  if (!sync || !sync.rows) return res.status(400).send('No data. Run Sync first.');

  const columns = [
    'league_key',
    'player_id',
    'name',
    'team',
    'team_full',
    'positions',
    'display_position',
    'status',
    'uniform_number',
    'percent_owned',
    'ownership_type',
    'waiver_date',
    'waiver_priority',
    'rostered_by',
    'availability',
  ];
  const csv = stringify(sync.rows, { header: true, columns });
  const safeKey = String(sync.leagueKey || 'league').replace(/\W+/g, '_');
  const filename = `yahoo_${safeKey}.csv`;
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.send(csv);
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});

// Optional HTTPS server for providers that require https redirect URIs (e.g., Yahoo)
try {
  const keyPath = process.env.HTTPS_KEY_PATH || path.join(__dirname, 'certs', 'local-key.pem');
  const certPath = process.env.HTTPS_CERT_PATH || path.join(__dirname, 'certs', 'local-cert.pem');
  if (fs.existsSync(keyPath) && fs.existsSync(certPath)) {
    const httpsServer = https.createServer(
      {
        key: fs.readFileSync(keyPath),
        cert: fs.readFileSync(certPath),
      },
      app
    );
    httpsServer.listen(HTTPS_PORT, () => {
      console.log(`HTTPS server listening on https://localhost:${HTTPS_PORT}`);
    });
  } else {
    console.log('HTTPS certs not found; HTTPS disabled.');
  }
} catch (e) {
  console.warn('Failed to start HTTPS server:', e.message || e);
}


