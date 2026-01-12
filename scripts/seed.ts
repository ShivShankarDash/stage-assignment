import { getDb } from '../src/db/index';

async function seed() {
  const db = await getDb();
  // create sample users
  const users = db.collection('users');
  await users.deleteMany({});
  await users.insertMany([
    { id: 'user-1', username: 'alice' },
    { id: 'user-2', username: 'bob' }
  ]);

  // contents
  const contents = db.collection('contents');
  await contents.deleteMany({});
  await contents.insertMany([
    { id: 'movie-1', type: 'movie', title: 'The Matrix' },
    { id: 'movie-2', type: 'movie', title: 'Inception' },
    { id: 'tv-1', type: 'tv', title: 'Breaking Bad' }
  ]);

  console.log('Seed completed');
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
