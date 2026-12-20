/// <reference types="vitest/config" />
import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import {
  applyMetricsEvent,
  buildPublicSummary,
  createEmptyMetrics,
  type MetricsData,
  type MetricsEvent,
} from './src/services/metricsEngine';

const METRICS_FILE = path.resolve(__dirname, 'data/metrics.json');

function readServerMetrics(): MetricsData {
  try {
    if (!fs.existsSync(METRICS_FILE)) {
      return createEmptyMetrics();
    }
    const raw = fs.readFileSync(METRICS_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<MetricsData>;
    const base = createEmptyMetrics();
    return {
      ...base,
      ...parsed,
      modulePlays: { ...base.modulePlays, ...(parsed.modulePlays ?? {}) },
      moduleClears: { ...base.moduleClears, ...(parsed.moduleClears ?? {}) },
    };
  } catch {
    return createEmptyMetrics();
  }
}

function writeServerMetrics(data: MetricsData): void {
  fs.mkdirSync(path.dirname(METRICS_FILE), { recursive: true });
  fs.writeFileSync(METRICS_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

function attachMetricsMiddleware(middlewares: {
  use: (
    route: string,
    fn: (req: IncomingMessage, res: ServerResponse, next: () => void) => void
  ) => void;
}) {
  middlewares.use('/api/metrics', (req, res, next) => {
    const urlPath = (req.url ?? '').split('?')[0];
    res.setHeader('Content-Type', 'application/json; charset=utf-8');

    if (req.method === 'GET' && (urlPath === '' || urlPath === '/')) {
      const data = readServerMetrics();
      res.statusCode = 200;
      res.end(JSON.stringify(buildPublicSummary(data, 'server')));
      return;
    }

    if (req.method === 'POST' && urlPath === '/event') {
      let body = '';
      req.on('data', (chunk) => {
        body += chunk;
      });
      req.on('end', () => {
        try {
          const event = JSON.parse(body) as MetricsEvent;
          const updated = applyMetricsEvent(readServerMetrics(), event);
          writeServerMetrics(updated);
          res.statusCode = 200;
          res.end(JSON.stringify(buildPublicSummary(updated, 'server')));
        } catch {
          res.statusCode = 400;
          res.end(JSON.stringify({ error: 'Invalid metrics payload' }));
        }
      });
      return;
    }

    next();
  });
}

function visitorMetricsPlugin(): Plugin {
  return {
    name: 'bitflow-visitor-metrics',
    configureServer(server) {
      attachMetricsMiddleware(server.middlewares);
    },
    configurePreviewServer(server) {
      attachMetricsMiddleware(server.middlewares);
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), visitorMetricsPlugin()],
  server: {
    watch: {
      ignored: ['**/data/**'],
    },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
