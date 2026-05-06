import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import cors from 'cors';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 80;

app.use(cors());
app.use(express.json());

// Serve the static files from the React Vite build
app.use(express.static(path.join(__dirname, 'dist')));

// An example health check API route for EC2 monitoring
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'EC2 Server is running smoothly!', timestamp: new Date() });
});

// Handles any requests that don't match the ones above and sends them to React router
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🚀 Krishi Sakhi Production Server running on port ${PORT}`);
});
