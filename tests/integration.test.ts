import app from '../src/server';
import { getDb, closeClient } from '../src/db/index';

let server: any;
const PORT = 4001;
const BASE = `http://localhost:${PORT}`;

beforeAll(async () => {
  server = app.listen(PORT);
  // ensure clean DB
  const db = await getDb();
  await db.collection('mylists').deleteMany({});
});

afterAll(async () => {
  server.close();
  await closeClient();
});

describe('MyList API integration', () => {
  it('adds item to list', async () => {
    const res = await fetch(`${BASE}/api/v1/mylists`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-user-id': 'user-1' },
      body: JSON.stringify({ contentId: 'movie-1', contentType: 'movie' })
    });
    expect(res.status).toBe(201);
    const json = await res.json();
    expect(json.item).toBeTruthy();
  });

  it('prevents duplicates', async () => {
    // add again
    const res = await fetch(`${BASE}/api/v1/mylists`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-user-id': 'user-1' },
      body: JSON.stringify({ contentId: 'movie-1', contentType: 'movie' })
    });
    expect(res.status).toBe(200);
  });

  it('lists items with pagination', async () => {
    // add additional items
    await fetch(`${BASE}/api/v1/mylists`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-user-id': 'user-1' },
      body: JSON.stringify({ contentId: 'movie-2', contentType: 'movie' })
    });
    const res = await fetch(`${BASE}/api/v1/mylists?limit=1`, {
      method: 'GET',
      headers: { 'x-user-id': 'user-1' }
    });
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.items.length).toBe(1);
    expect(json.nextCursor).toBeTruthy();
  });

  it('removes item from list', async () => {
    const res = await fetch(`${BASE}/api/v1/mylists/movie-1`, {
      method: 'DELETE',
      headers: { 'x-user-id': 'user-1' }
    });
    expect([204, 200]).toContain(res.status);
  });
});
