import { MongoClient } from 'mongodb';
import dotenv from 'dotenv';

dotenv.config();

const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/buildmylist';

let client: MongoClient | null = null;

export async function getClient() {
  if (!client) {
    client = new MongoClient(uri);
    await client.connect();
  }
  return client;
}

export async function getDb() {
  const c = await getClient();
  return c.db();
}

export async function closeClient() {
  if (client) {
    await client.close();
    client = null;
  }
}
