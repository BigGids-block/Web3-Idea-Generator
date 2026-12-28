import { getStore } from '@netlify/blobs';
import { handle } from '../board.mjs';

export default (req) => handle(req, getStore({ name: 'ai-check', consistency: 'strong' }));

export const config = {
  path: '/api/:action',
  rateLimit: { windowLimit: 30, windowSize: 60, aggregateBy: ['ip', 'domain'] },
};
