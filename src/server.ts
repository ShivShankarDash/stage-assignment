import express from 'express';
import bodyParser from 'body-parser';
import mylistsRouter from './routes/mylists';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(bodyParser.json());

app.use('/api/v1/mylists', mylistsRouter);

app.get('/health', (req, res) => res.json({ status: 'ok' }));

const port = parseInt(process.env.PORT || '3000', 10);

if (process.env.NODE_ENV !== 'test') {
  app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
  });
}

export default app;
