const DATA_API_URL: string | undefined = (globalThis as any).MONGODB_DATA_API_URL || process.env.MONGODB_DATA_API_URL;
const DATA_API_KEY: string | undefined = (globalThis as any).MONGODB_DATA_API_KEY || process.env.MONGODB_DATA_API_KEY;
const DATA_SOURCE: string = (globalThis as any).MONGODB_DATA_SOURCE || process.env.MONGODB_DATA_SOURCE || 'Cluster0';
const DATABASE: string = (globalThis as any).MONGODB_DATABASE || process.env.MONGODB_DATABASE || 'buildmylist';

async function dataApiRequest(action: string, body: any) {
  if (!DATA_API_URL || !DATA_API_KEY) throw new Error('Missing Data API config');
  const res = await fetch(`${DATA_API_URL}/action/${action}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Request-Headers': '*',
      'api-key': DATA_API_KEY
    },
    body: JSON.stringify({ dataSource: DATA_SOURCE, database: DATABASE, ...body })
  });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Data API ${action} failed: ${res.status} ${txt}`);
  }
  return res.json();
}

export async function insertOne(collection: string, document: any) {
  return dataApiRequest('insertOne', { collection, document });
}

export async function find(collection: string, filter: any, options: any = {}) {
  return dataApiRequest('find', { collection, filter, ...options });
}

export async function findOne(collection: string, filter: any) {
  return dataApiRequest('findOne', { collection, filter });
}

export async function deleteOne(collection: string, filter: any) {
  return dataApiRequest('deleteOne', { collection, filter });
}

export async function updateOne(collection: string, filter: any, update: any) {
  return dataApiRequest('updateOne', { collection, filter, update });
}
