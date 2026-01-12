export default {
  async fetch(request: Request) {
    const url = new URL(request.url);
    const method = request.method;
    const pathname = url.pathname;

    // Basic routing for scaffolded endpoints
    if (method === 'POST' && pathname === '/lists') {
      return (await import('./routes/lists.js')).createList(request);
    }

    const listIdMatch = pathname.match(/^\/lists\/([^\/]+)$/);
    if (method === 'GET' && listIdMatch) {
      return (await import('./routes/lists.js')).getList(request, listIdMatch[1]);
    }

    if (method === 'PUT' && listIdMatch) {
      return (await import('./routes/lists.js')).updateList(request, listIdMatch[1]);
    }

    if (method === 'DELETE' && listIdMatch) {
      return (await import('./routes/lists.js')).deleteList(request, listIdMatch[1]);
    }

    const itemMatch = pathname.match(/^\/lists\/([^\/]+)\/items(?:\/([^\/]+))?$/);
    if (itemMatch && method === 'POST') {
      return (await import('./routes/lists.js')).addItem(request, itemMatch[1]);
    }

    if (itemMatch && itemMatch[2] && method === 'PUT') {
      return (await import('./routes/lists.js')).updateItem(request, itemMatch[1], itemMatch[2]);
    }

    if (itemMatch && itemMatch[2] && method === 'DELETE') {
      return (await import('./routes/lists.js')).deleteItem(request, itemMatch[1], itemMatch[2]);
    }

    if (method === 'GET' && pathname === '/lists') {
      return (await import('./routes/lists.js')).listLists(request);
    }

    if (method === 'POST' && /^\/lists\/[^\/]+\/share$/.test(pathname)) {
      const id = pathname.split('/')[2];
      return (await import('./routes/lists.js')).shareList(request, id);
    }

    if (method === 'POST' && pathname === '/auth/register') {
      return (await import('./routes/lists.js')).register(request);
    }

    if (method === 'POST' && pathname === '/auth/login') {
      return (await import('./routes/lists.js')).login(request);
    }

    return new Response(JSON.stringify({ error: 'not_found' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};
