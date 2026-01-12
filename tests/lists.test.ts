import { createList, getList } from '../src/routes/lists';

describe('Routes scaffold', () => {
  it('createList returns 501 not implemented', async () => {
    const req = new Request('http://localhost/lists', { method: 'POST', body: JSON.stringify({ name: 'foo' }) });
    const res = await createList(req);
    expect(res.status).toBe(501);
  });

  it('getList returns 501 not implemented', async () => {
    const req = new Request('http://localhost/lists/123', { method: 'GET' });
    const res = await getList(req, '123');
    expect(res.status).toBe(501);
  });
});
