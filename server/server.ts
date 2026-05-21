import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.ts';
import programRoutes from './routes/programs.ts';
import kegiatanRoutes from './routes/kegiatan.ts';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = process.env.NODE_ENV === 'production' ? (process.env.PORT || 3000) : 3001;

  app.use(express.json());

  // API Routes
  app.use('/api/auth', authRoutes);
  app.use('/api/programs', programRoutes);
  app.use('/api/kegiatan', kegiatanRoutes);

  // In production, serve the React app compiled static files
  if (process.env.NODE_ENV === 'production') {
    const distPath = path.join(process.cwd(), 'client', 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    // Basic status endpoint for dev API server
    app.get('/', (req, res) => {
      res.json({ message: 'TIH Monitoring API Server is running' });
    });
  }

  app.listen(Number(PORT), '0.0.0.0', () => {
    console.log(`TIH Monitoring Server running on port ${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Failed to start server:', err);
});
