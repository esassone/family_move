import express from 'express';
import cors from 'cors';
import { initDB } from './db/db';
import dotenv from 'dotenv';
import housesRouter from './routes/houses';
import searchRouter from './routes/search';
import schoolsRouter from './routes/schools';

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use('/api/houses', housesRouter);
app.use('/api/search', searchRouter);
app.use('/api/schools', schoolsRouter);

// Basic health check
app.get('/', (req, res) => {
  res.send('Family House Finder API is running');
});

const startServer = async () => {
  try {
    await initDB();
    app.listen(port, () => {
      console.log(`Server is running at http://localhost:${port}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
  }
};

startServer();
