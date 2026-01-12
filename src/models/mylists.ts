import { ObjectId } from 'mongodb';
import { getDb } from '../db/index';

export type ContentType = 'movie' | 'tv';

export interface MyListItem {
  _id?: ObjectId;
  userId: string;
  contentId: string;
  contentType: ContentType;
  addedAt: Date;
}

export async function ensureIndexes() {
  const db = await getDb();
  const col = db.collection('mylists');
  await col.createIndex({ userId: 1, contentId: 1 }, { unique: true });
  await col.createIndex({ userId: 1, addedAt: -1 });
}

export async function addToList(userId: string, contentId: string, contentType: ContentType) {
  const db = await getDb();
  const col = db.collection<MyListItem>('mylists');
  const now = new Date();
  try {
    const res = await col.insertOne({ userId, contentId, contentType, addedAt: now });
    return { insertedId: res.insertedId, userId, contentId, contentType, addedAt: now };
  } catch (err: any) {
    // Duplicate key -> already exists
    if (err?.code === 11000) {
      const existing = await col.findOne({ userId, contentId });
      return { existing };
    }
    throw err;
  }
}

export async function removeFromList(userId: string, contentId: string) {
  const db = await getDb();
  const col = db.collection<MyListItem>('mylists');
  const res = await col.deleteOne({ userId, contentId });
  return res.deletedCount === 1;
}

// Cursor is base64 of JSON { addedAt: ISOString, _id: hex }
export function encodeCursor(obj: any) {
  return Buffer.from(JSON.stringify(obj)).toString('base64url');
}

export function decodeCursor(cursor?: string) {
  if (!cursor) return null;
  try {
    const s = Buffer.from(cursor, 'base64url').toString();
    return JSON.parse(s);
  } catch {
    return null;
  }
}

export async function listMyItems(userId: string, limit = 20, cursor?: string) {
  const db = await getDb();
  const col = db.collection<MyListItem>('mylists');
  const q: any = { userId };
  const sort: Record<string, 1 | -1> = { addedAt: -1, _id: -1 };
  if (cursor) {
    const c = decodeCursor(cursor);
    if (c && c.addedAt && c._id) {
      q.$or = [
        { addedAt: { $lt: new Date(c.addedAt) } },
        { addedAt: new Date(c.addedAt), _id: { $lt: new ObjectId(c._id) } }
      ];
    }
  }
  const items = await col.find(q).sort(sort).limit(Math.min(limit, 100)).toArray();
  let nextCursor: string | undefined;
  if (items.length === Math.min(limit, 100)) {
    const last = items[items.length - 1];
    nextCursor = encodeCursor({ addedAt: last.addedAt.toISOString(), _id: last._id?.toHexString() });
  }
  return { items, nextCursor };
}
