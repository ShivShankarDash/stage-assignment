import express from 'express';
import { addToList, removeFromList, listMyItems, ensureIndexes, ContentType } from '../models/mylists';

const router = express.Router();

// Middleware: simple auth by header x-user-id
function auth(req: express.Request, res: express.Response, next: express.NextFunction) {
  const userId = req.header('x-user-id');
  if (!userId) return res.status(401).json({ error: 'unauthorized' });
  // attach to request
  (req as any).userId = userId;
  next();
}

router.use(auth);

router.post('/', async (req, res) => {
  const userId = (req as any).userId as string;
  const { contentId, contentType } = req.body || {};
  if (!contentId || !contentType) return res.status(400).json({ error: 'missing_fields' });
  if (contentType !== 'movie' && contentType !== 'tv') return res.status(400).json({ error: 'invalid_contentType' });
  try {
    await ensureIndexes();
    const r = await addToList(userId, contentId, contentType as ContentType);
    if ((r as any).existing) return res.status(200).json({ item: (r as any).existing });
    return res.status(201).json({ item: { id: (r as any).insertedId, userId, contentId, contentType, addedAt: (r as any).addedAt } });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'server_error' });
  }
});

router.delete('/:contentId', async (req, res) => {
  const userId = (req as any).userId as string;
  const { contentId } = req.params;
  if (!contentId) return res.status(400).json({ error: 'missing_contentId' });
  try {
    const ok = await removeFromList(userId, contentId);
    if (!ok) return res.status(404).json({ error: 'not_found' });
    return res.status(204).send();
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'server_error' });
  }
});

router.get('/', async (req, res) => {
  const userId = (req as any).userId as string;
  const limit = parseInt((req.query.limit as string) || '20', 10) || 20;
  const cursor = req.query.cursor as string | undefined;
  try {
    const r = await listMyItems(userId, limit, cursor);
    return res.status(200).json({ items: r.items, nextCursor: r.nextCursor });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'server_error' });
  }
});

export default router;
