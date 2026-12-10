import type { IncomingMessage, ServerResponse } from 'http';
import app from '../server/app.js';

export default function handler(req: IncomingMessage, res: ServerResponse): void {
  const rawUrl = req.url || '/';
  const parsed = new URL(rawUrl, 'http://localhost');
  const rewrittenPath = parsed.searchParams.get('__path');

  if (rewrittenPath && (parsed.pathname === '/api/handler' || parsed.pathname === '/api/handler.ts')) {
    parsed.searchParams.delete('__path');
    const qs = parsed.searchParams.toString();
    req.url = qs ? `${rewrittenPath}?${qs}` : rewrittenPath;
  }

  app(req as Parameters<typeof app>[0], res as Parameters<typeof app>[1]);
}
