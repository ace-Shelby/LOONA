import { EventEmitter } from 'events';

class ProjectEventEmitter extends EventEmitter {}

// Global singleton event emitter for project SSE streams
export const projectEvents = new ProjectEventEmitter();

// Increase max listeners if many concurrent generations are expected
projectEvents.setMaxListeners(100);
