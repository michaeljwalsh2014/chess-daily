import {HUMAN_MATCH_URL} from './human-match-config.js?v=human-lobby';

export function matchmakingConfigured() {
  return /^https:\/\//.test(HUMAN_MATCH_URL);
}

export function connectToHumanLobby({control, rating, session, onMessage, onClose}) {
  if (!matchmakingConfigured()) throw new Error('The online lobby is not connected yet.');
  const endpoint = new URL(HUMAN_MATCH_URL);
  endpoint.pathname = `${endpoint.pathname.replace(/\/$/, '')}/match`;
  endpoint.protocol = 'wss:';
  const socket = new WebSocket(endpoint);
  socket.addEventListener('open', () => socket.send(JSON.stringify({
    type: 'join', control, rating, session, name: 'Chess Daily player',
  })));
  socket.addEventListener('message', event => {
    try { onMessage(JSON.parse(event.data)); } catch { onMessage({type: 'error', message: 'The lobby sent an unreadable message.'}); }
  });
  socket.addEventListener('close', event => onClose(event));
  socket.addEventListener('error', () => onMessage({type: 'error', message: 'Could not reach the online lobby. Please try again.'}));
  return socket;
}
