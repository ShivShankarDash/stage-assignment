import { insertOne, find, findOne, deleteOne } from './mongodbDataApiWorker';

function json(body: any, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

function readJson(request: Request) {
  return request.json().catch(() => ({}));
}

function getUserId(request: Request) {
  return request.headers.get('x-user-id');
}

function encodeCursor(obj: any) {
  return btoa(JSON.stringify(obj));
}

function decodeCursor(cursor?: string) {
  if (!cursor) return null;
  try { return JSON.parse(atob(cursor)); } catch { return null; }
}

async function handleAdd(request: Request) {
  const userId = getUserId(request);
  if (!userId) return json({ error: 'unauthorized' }, 401);
  const body = await readJson(request);
  const { contentId, contentType } = body || {};
  if (!contentId || !contentType) return json({ error: 'missing_fields' }, 400);
  if (contentType !== 'movie' && contentType !== 'tv') return json({ error: 'invalid_contentType' }, 400);

  // try insert; if duplicate, return existing
  try {
    const doc = { userId, contentId, contentType, addedAt: new Date().toISOString() };
    const r = await insertOne('mylists', doc);
    if (r.insertedId) return json({ item: { id: r.insertedId, ...doc } }, 201);
  } catch (err: any) {
    // Data API returns error for duplicate; fetch existing
    const existing = await findOne('mylists', { userId, contentId });
    if (existing && existing.document) return json({ item: existing.document }, 200);
    return json({ error: 'server_error' }, 500);
  }
  return json({ error: 'server_error' }, 500);
}

async function handleDelete(request: Request, contentId: string) {
  const userId = getUserId(request);
  if (!userId) return json({ error: 'unauthorized' }, 401);
  if (!contentId) return json({ error: 'missing_contentId' }, 400);
  const r = await deleteOne('mylists', { userId, contentId });
  if (r.deletedCount === 1) return new Response(null, { status: 204 });
  return json({ error: 'not_found' }, 404);
}

async function handleList(request: Request) {
  const userId = getUserId(request);
  if (!userId) return json({ error: 'unauthorized' }, 401);
  const url = new URL(request.url);
  const limit = Math.min(100, Math.max(1, parseInt(url.searchParams.get('limit') || '20', 10)));
  const cursor = url.searchParams.get('cursor') || undefined;

  const filter: any = { userId };
  const sort = { addedAt: -1 };
  if (cursor) {
    const c = decodeCursor(cursor);
    if (c && c.addedAt) {
      filter.addedAt = { $lt: c.addedAt };
    }
  }
  const r = await find('mylists', filter, { sort, limit });
  const items = (r.documents || []).map((d: any) => d);
  let nextCursor: string | undefined;
  if (items.length === limit) {
    const last = items[items.length - 1];
    nextCursor = encodeCursor({ addedAt: last.addedAt });
  }
  return json({ items, nextCursor }, 200);
}

export default {
  async fetch(request: Request) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/^\/+/, '');
    const method = request.method;
    try {
      if (method === 'POST' && path === 'api/v1/mylists') return handleAdd(request);
      const delMatch = path.match(/^api\/v1\/mylists\/([^\/]+)$/);
      if (method === 'DELETE' && delMatch) return handleDelete(request, decodeURIComponent(delMatch[1]));
      if (method === 'GET' && path === 'api/v1/mylists') return handleList(request);
      return json({ error: 'not_found' }, 404);
    } catch (err: any) {
      return json({ error: 'server_error', message: String(err.message) }, 500);
    }
  }
};
