import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { existsSync } from 'node:fs';
import path from 'node:path';

function serveCasePagesInDev(): Plugin {
  return {
    name: 'serve-case-pages-in-dev',
    configureServer(server) {
      server.middlewares.use((request, _response, next) => {
        if (!request.url) {
          next();
          return;
        }

        const queryIndex = request.url.indexOf('?');
        const pathname = queryIndex < 0 ? request.url : request.url.slice(0, queryIndex);
        const query = queryIndex < 0 ? '' : request.url.slice(queryIndex);
        const match = pathname.match(/^\/(en|ru)\/cases\/([a-z0-9-]+)\/?$/);

        if (match) {
          const caseIndex = path.resolve(process.cwd(), 'public', match[1], 'cases', match[2], 'index.html');
          if (existsSync(caseIndex)) {
            request.url = `${pathname.endsWith('/') ? pathname : `${pathname}/`}index.html${query}`;
          }
        }

        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), serveCasePagesInDev()],
});
