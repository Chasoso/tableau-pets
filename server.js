import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';

const resources = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/app.css', ['app.css', 'text/css; charset=utf-8']],
  ['/app.js', ['app.js', 'text/javascript; charset=utf-8']],
  ['/core/pet.js', ['core/pet.js', 'text/javascript; charset=utf-8']],
  ['/pets/index.js', ['pets/index.js', 'text/javascript; charset=utf-8']],
  ['/title-bar.js', ['title-bar.js', 'text/javascript; charset=utf-8']],
  ['/vendor/tableau.extensions.1.18.1.min.js', ['vendor/tableau.extensions.1.18.1.min.js', 'text/javascript; charset=utf-8']],
]);

function findResource(path) {
  if (/^\/pets\/[a-z0-9-]+\/definition\.js$/.test(path)) {
    return [path.slice(1), 'text/javascript; charset=utf-8'];
  }
  if (/^\/pets\/[a-z0-9-]+\/frames\.png$/.test(path)) {
    return [path.slice(1), 'image/png'];
  }
  return resources.get(path);
}

export function createPetServer() {
  return createServer(async (request, response) => {
    const resource = findResource(request.url.split('?')[0]);
    if (!resource) {
      response.writeHead(404).end();
      return;
    }
    if (!['GET', 'HEAD'].includes(request.method)) {
      response.writeHead(405, { Allow: 'GET, HEAD' }).end();
      return;
    }

    const [file, type] = resource;
    try {
      const content = await readFile(new URL(`./public/${file}`, import.meta.url));
      response.writeHead(200, {
        'Content-Type': type,
        'Content-Length': content.length,
        'Cache-Control': 'no-cache',
        'X-Content-Type-Options': 'nosniff',
      });
      response.end(request.method === 'HEAD' ? undefined : content);
    } catch (error) {
      if (error.code === 'ENOENT') {
        response.writeHead(404).end();
        return;
      }
      console.error(`Cannot serve ${file}:`, error.message);
      response.writeHead(500).end();
    }
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  // Keep both IPv4 and IPv6 localhost available for the embedded webview.
  for (const host of ['127.0.0.1', '::1']) {
    const server = createPetServer();
    server.on('error', (error) => {
      if (host === '::1' && ['EAFNOSUPPORT', 'EADDRNOTAVAIL'].includes(error.code)) return;
      console.error(error.message);
      process.exit(1);
    });
    server.listen(8769, host, () => console.log('Tableau Pets listening on ' + host + ' port 8769'));
  }
}
