import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig, Plugin } from 'vite';

function celebrationPersistencePlugin(): Plugin {
  const writePhotos = (photosMap: Record<string, string>) => {
    const publicDir = path.resolve(process.cwd(), 'public');
    if (!fs.existsSync(publicDir)) {
      fs.mkdirSync(publicDir, { recursive: true });
    }

    const assetsDir = path.resolve(process.cwd(), 'src/assets');
    if (!fs.existsSync(assetsDir)) {
      fs.mkdirSync(assetsDir, { recursive: true });
    }

    const cleanMap: Record<string, string> = {};
    for (const [key, val] of Object.entries(photosMap || {})) {
      if (typeof val === 'string' && val.startsWith('data:image')) {
        cleanMap[key] = val;
        const base64Data = val.replace(/^data:image\/[\w+.-]+;base64,/, '');
        const buffer = Buffer.from(base64Data, 'base64');
        const safeKey = key.replace(/[^a-zA-Z0-9_-]/g, '');
        if (safeKey) {
          fs.writeFileSync(path.join(publicDir, `${safeKey}.jpg`), buffer);
        }
      }
    }

    fs.writeFileSync(
      path.join(assetsDir, 'embeddedPhotos.json'),
      JSON.stringify(cleanMap, null, 2)
    );

    // Clean up removed sister-*.jpg files in public/
    const existingFiles = fs.readdirSync(publicDir);
    for (const file of existingFiles) {
      if (file.startsWith('sister-') && file.endsWith('.jpg')) {
        const key = file.replace(/\.jpg$/, '');
        if (!cleanMap[key]) {
          try {
            fs.unlinkSync(path.join(publicDir, file));
          } catch {
            // ignore unlink errors
          }
        }
      }
    }

    return Object.keys(cleanMap).length;
  };

  return {
    name: 'celebration-persistence-plugin',
    configureServer(server) {
      server.middlewares.use('/api/sync-celebration', (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end(JSON.stringify({ error: 'Method not allowed' }));
          return;
        }

        let body = '';
        req.on('data', (chunk) => {
          body += chunk;
        });
        req.on('end', () => {
          try {
            const payload = JSON.parse(body || '{}');
            const assetsDir = path.resolve(process.cwd(), 'src/assets');
            if (!fs.existsSync(assetsDir)) {
              fs.mkdirSync(assetsDir, { recursive: true });
            }

            let photoCount = 0;
            if (payload.photos && typeof payload.photos === 'object') {
              photoCount = writePhotos(payload.photos);
            }

            if (payload.config && typeof payload.config === 'object') {
              fs.writeFileSync(
                path.join(assetsDir, 'celebrationConfig.json'),
                JSON.stringify(payload.config, null, 2)
              );
            }

            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ success: true, photoCount }));
          } catch (err) {
            res.statusCode = 500;
            res.end(JSON.stringify({ error: String(err) }));
          }
        });
      });

      // Backwards-compatible photo-only sync endpoint
      server.middlewares.use('/api/sync-photos', (req, res) => {
        if (req.method === 'POST') {
          let body = '';
          req.on('data', (chunk) => {
            body += chunk;
          });
          req.on('end', () => {
            try {
              const data = JSON.parse(body || '{}');
              const count = writePhotos(data);
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ success: true, count }));
            } catch (err) {
              res.statusCode = 500;
              res.end(JSON.stringify({ error: String(err) }));
            }
          });
        } else {
          res.end();
        }
      });
    },
  };
}

export default defineConfig(() => {
  return {
    base: './',
    build: {
      assetsInlineLimit: 204800,
    },
    plugins: [react(), tailwindcss(), celebrationPersistencePlugin()],
    resolve: {
      alias: {
        '@': path.resolve(process.cwd(), '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
