// Runs simulated players off the main thread, one job per message.
import { parentPort } from 'node:worker_threads';
import { PERSONAS } from './personas.js';
import { simulate } from './player.js';

parentPort.on('message', ({ persona, seed, horizon }) => {
  parentPort.postMessage(simulate(PERSONAS[persona], { seed, ...(horizon ? { horizon } : {}) }));
});
