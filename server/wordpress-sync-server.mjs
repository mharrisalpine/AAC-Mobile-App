import crypto from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

const DEFAULT_STATE = {
  site: null,
  last_event: null,
  last_request_id: null,
  last_received_at: null,
  received_count: 0,
  items: [],
  recent_events: [],
};

const host = process.env.WORDPRESS_SYNC_HOST || '127.0.0.1';
const port = Number.parseInt(process.env.WORDPRESS_SYNC_PORT || '8787', 10);
const webhookPath = normalizePath(process.env.WORDPRESS_SYNC_PATH || '/api/wordpress-sync');
const healthPath = `${webhookPath}/health`;
const stateFile = path.resolve(
  projectRoot,
  process.env.WORDPRESS_SYNC_STATE_FILE || 'data/wordpress-sync-state.json'
);
const syncToken =
  process.env.WORDPRESS_SYNC_TOKEN ||
  process.env.WP_PAGE_MATCHED_SYNC_TOKEN ||
  '';

function normalizePath(value) {
  const withLeadingSlash = `/${String(value || '').replace(/^\/+/, '')}`;
  return withLeadingSlash.replace(/\/+$/, '') || '/';
}

function createDefaultState() {
  return structuredClone(DEFAULT_STATE);
}

async function ensureStateDir() {
  await mkdir(path.dirname(stateFile), { recursive: true });
}

async function loadState() {
  try {
    const content = await readFile(stateFile, 'utf8');
    const parsed = JSON.parse(content);
    return {
      ...createDefaultState(),
      ...parsed,
      items: Array.isArray(parsed?.items) ? parsed.items : [],
      recent_events: Array.isArray(parsed?.recent_events) ? parsed.recent_events : [],
    };
  } catch (error) {
    if (error && error.code === 'ENOENT') {
      return createDefaultState();
    }

    throw error;
  }
}

async function saveState(state) {
  await ensureStateDir();
  await writeFile(stateFile, `${JSON.stringify(state, null, 2)}\n`, 'utf8');
}

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  response.end(`${JSON.stringify(payload, null, 2)}\n`);
}

function getAuthorizationToken(request) {
  const header = request.headers.authorization || '';
  const match = /^Bearer\s+(.+)$/i.exec(header);
  if (match) {
    return match[1].trim();
  }

  const alternative = request.headers['x-page-matched-token'];
  return typeof alternative === 'string' ? alternative.trim() : '';
}

function hasValidSignature(rawBody, signatureHeader) {
  if (!syncToken || typeof signatureHeader !== 'string' || !signatureHeader.startsWith('sha256=')) {
    return false;
  }

  const expected = `sha256=${crypto.createHmac('sha256', syncToken).update(rawBody).digest('hex')}`;
  const provided = signatureHeader.trim();

  return (
    expected.length === provided.length &&
    crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(provided))
  );
}

function isAuthorized(request, rawBody) {
  if (!syncToken) {
    return true;
  }

  const token = getAuthorizationToken(request);
  if (token && token === syncToken) {
    return true;
  }

  return hasValidSignature(rawBody, request.headers['x-page-matched-signature']);
}

function sortItems(items) {
  return [...items].sort((left, right) => {
    const leftRoute = left?.route || '';
    const rightRoute = right?.route || '';

    if (leftRoute === rightRoute) {
      return Number(left?.id || 0) - Number(right?.id || 0);
    }

    return leftRoute.localeCompare(rightRoute);
  });
}

function upsertItem(items, nextItem) {
  const filtered = items.filter((item) => {
    if (!item) {
      return false;
    }

    if (nextItem.id && item.id === nextItem.id) {
      return false;
    }

    if (nextItem.route && item.route === nextItem.route) {
      return false;
    }

    return true;
  });

  filtered.push(nextItem);
  return sortItems(filtered);
}

function removeItem(items, deletedItem) {
  return items.filter((item) => {
    if (!item) {
      return false;
    }

    if (deletedItem.id && item.id === deletedItem.id) {
      return false;
    }

    if (deletedItem.route && item.route === deletedItem.route) {
      return false;
    }

    return true;
  });
}

function applyEvent(state, body) {
  const event = body?.event || 'unknown';
  const payload = body?.payload || {};
  const nextState = {
    ...state,
    site: body?.site || state.site,
    last_event: event,
    last_request_id: body?.request_id || null,
    last_received_at: body?.sent_at || new Date().toISOString(),
    received_count: Number(state.received_count || 0) + 1,
  };

  if (event === 'content.full_sync' && Array.isArray(payload.items)) {
    nextState.items = sortItems(payload.items.filter(Boolean));
  } else if ((event === 'content.published' || event === 'content.updated') && payload.item) {
    nextState.items = upsertItem(state.items || [], payload.item);
  } else if (event === 'content.deleted' && payload.item) {
    nextState.items = removeItem(state.items || [], payload.item);
  }

  const recentEvent = {
    event,
    request_id: body?.request_id || null,
    sent_at: body?.sent_at || null,
    received_at: new Date().toISOString(),
    item_id: payload?.item?.id || null,
    route: payload?.item?.route || null,
    item_count: Array.isArray(payload?.items) ? payload.items.length : null,
  };

  nextState.recent_events = [recentEvent, ...(state.recent_events || [])].slice(0, 50);

  return nextState;
}

function buildSummary(state) {
  return {
    ok: true,
    webhook_path: webhookPath,
    state_file: stateFile,
    token_configured: Boolean(syncToken),
    site: state.site,
    last_event: state.last_event,
    last_request_id: state.last_request_id,
    last_received_at: state.last_received_at,
    received_count: state.received_count,
    item_count: Array.isArray(state.items) ? state.items.length : 0,
    recent_events: state.recent_events || [],
  };
}

async function readBody(request) {
  const chunks = [];
  let size = 0;

  for await (const chunk of request) {
    size += chunk.length;
    if (size > 2 * 1024 * 1024) {
      throw new Error('Request body exceeds 2MB limit.');
    }
    chunks.push(chunk);
  }

  return Buffer.concat(chunks).toString('utf8');
}

const server = createServer(async (request, response) => {
  const url = new URL(request.url || '/', `http://${request.headers.host || 'localhost'}`);

  if (request.method === 'GET' && url.pathname === healthPath) {
    sendJson(response, 200, {
      ok: true,
      webhook_path: webhookPath,
      state_file: stateFile,
      token_configured: Boolean(syncToken),
      now: new Date().toISOString(),
    });
    return;
  }

  if (request.method === 'GET' && url.pathname === webhookPath) {
    const state = await loadState();

    if (syncToken && getAuthorizationToken(request) !== syncToken) {
      sendJson(response, 401, {
        ok: false,
        error: 'Missing or invalid bearer token.',
      });
      return;
    }

    sendJson(response, 200, {
      ...buildSummary(state),
      items: state.items,
    });
    return;
  }

  if (request.method === 'POST' && url.pathname === webhookPath) {
    let rawBody = '';

    try {
      rawBody = await readBody(request);
    } catch (error) {
      sendJson(response, 413, {
        ok: false,
        error: error instanceof Error ? error.message : 'Unable to read request body.',
      });
      return;
    }

    if (!isAuthorized(request, rawBody)) {
      sendJson(response, 401, {
        ok: false,
        error: 'Missing or invalid sync token / signature.',
      });
      return;
    }

    let body;
    try {
      body = JSON.parse(rawBody || '{}');
    } catch {
      sendJson(response, 400, {
        ok: false,
        error: 'Request body must be valid JSON.',
      });
      return;
    }

    const currentState = await loadState();
    const nextState = applyEvent(currentState, body);
    await saveState(nextState);

    console.log(
      `[wordpress-sync] ${body?.event || 'unknown'} received at ${new Date().toISOString()}`
    );

    sendJson(response, 200, {
      ok: true,
      stored: true,
      event: body?.event || null,
      item_count: Array.isArray(nextState.items) ? nextState.items.length : 0,
      state_file: stateFile,
    });
    return;
  }

  sendJson(response, 404, {
    ok: false,
    error: 'Not found.',
    webhook_path: webhookPath,
    health_path: healthPath,
  });
});

server.listen(port, host, () => {
  console.log(`[wordpress-sync] Listening on http://${host}:${port}${webhookPath}`);
  console.log(`[wordpress-sync] Health check: http://${host}:${port}${healthPath}`);
  console.log(
    `[wordpress-sync] Sync token ${syncToken ? 'configured' : 'not configured; requests are unsecured'}`
  );
  console.log(`[wordpress-sync] State file: ${stateFile}`);
});
