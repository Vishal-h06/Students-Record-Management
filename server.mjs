import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, 'dist');
const indexHtmlPath = path.join(distDir, 'index.html');

const app = express();
const port = Number(process.env.PORT) || 3000;

app.disable('x-powered-by');

// Serve built assets at both /Students-Record-Management and / so local, Render,
// and subpath-configured builds all resolve cleanly.
app.use('/Students-Record-Management', express.static(distDir));
app.use(express.static(distDir));

app.get('*', (_req, res) => {
  if (fs.existsSync(indexHtmlPath)) {
    res.sendFile(indexHtmlPath);
    return;
  }
  res.status(404).send('Production build not found. Run npm run build first.');
});

app.listen(port, '0.0.0.0', () => {
  console.log(`StudentHub server running on http://0.0.0.0:${port}`);
});
