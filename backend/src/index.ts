import express from 'express';
import cors from 'cors';
import directoriesRouter from './routes/directories';
import filesRouter from './routes/files';
import operationsRouter from './routes/operations';

const app = express();
const PORT = process.env.PORT || 3004;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/directories', directoriesRouter);
app.use('/api/files', filesRouter);
app.use('/api', operationsRouter);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Cloud Disk API is running' });
});

app.listen(PORT, () => {
  console.log(`Cloud Disk Backend is running on port ${PORT}`);
});
