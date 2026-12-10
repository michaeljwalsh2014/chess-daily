const ALLOWED_CONTROLS = new Set(['30s', '1', '0', '5', '10', '15+10', '30']);
const MAX_RATING = 3000;
const MAX_WAITING = 120;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/health') {
      return Response.json({ ok: true, service: 'Chess Daily human matchmaking' }, {
        headers: corsHeaders(request, env),
      });
    }
    if (url.pathname !== '/match' || request.headers.get('Upgrade')?.toLowerCase() !== 'websocket') {
      return new Response('Not found', { status: 404, headers: corsHeaders(request, env) });
    }
    const origin = request.headers.get('Origin');
    if (origin !== env.ALLOWED_ORIGIN) return new Response('Origin not allowed', { status: 403 });
    const id = env.LOBBY.idFromName('global');
    return env.LOBBY.get(id).fetch(request);
  },
};

function corsHeaders(request, env) {
  return {
    'Access-Control-Allow-Origin': request.headers.get('Origin') === env.ALLOWED_ORIGIN ? env.ALLOWED_ORIGIN : 'null',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Cache-Control': 'no-store',
  };
}

export class Lobby {
  constructor(state) {
    this.state = state;
  }

  async fetch(request) {
    const pair = new WebSocketPair();
    this.state.acceptWebSocket(pair[1]);
    return new Response(null, { status: 101, webSocket: pair[0] });
  }

  webSocketMessage(socket, raw) {
    let message;
    try {
      if (typeof raw !== 'string' || raw.length > 2000) return socket.close(1009, 'Message too large');
      message = JSON.parse(raw);
    } catch { return socket.close(1007, 'Invalid message'); }

    if (message.type === 'join') return this.join(socket, message);
    const attachment = socket.deserializeAttachment() || {};
    if (message.type === 'leave') {
      this.removeFromQueue(socket);
      try { socket.close(1000, 'Left matchmaking'); } catch {}
      return;
    }
    if (message.type === 'move' || message.type === 'resign' || message.type === 'game-over' || message.type === 'draw-offer' || message.type === 'draw-response') {
      if (!attachment.matchId) return;
      const opponent = this.state.getWebSockets().find(peer => {
        const data = peer.deserializeAttachment() || {};
        return data.matchId === attachment.matchId && data.session !== attachment.session;
      });
      if (opponent) {
        try { opponent.send(JSON.stringify({ ...message, from: attachment.name || 'Opponent' })); } catch {}
      }
    }
  }

  webSocketClose(socket) { this.removeFromQueue(socket); }
  webSocketError(socket) { this.removeFromQueue(socket); }

  join(socket, message) {
    const control = String(message.control || '');
    const session = String(message.session || '').slice(0, 80);
    const name = `Guest ${Math.floor(1000 + Math.random() * 9000)}`;
    const rating = Math.max(100, Math.min(MAX_RATING, Math.round(Number(message.rating) || 800)));
    if (!ALLOWED_CONTROLS.has(control) || !/^[\w-]+$/.test(session)) {
      socket.send(JSON.stringify({ type: 'error', message: 'Choose a valid time control and try again.' }));
      return socket.close(1008, 'Invalid queue request');
    }
    socket.serializeAttachment({ session, name, rating, control, joinedAt: Date.now(), matchId: null });
    const sockets = this.state.getWebSockets();
    const waiting = sockets.filter(peer => {
      const data = peer.deserializeAttachment() || {};
      return peer !== socket && !data.matchId && data.control === control;
    });
    waiting.sort((a, b) => {
      const aa = a.deserializeAttachment() || {}, bb = b.deserializeAttachment() || {};
      return Math.abs(aa.rating - rating) - Math.abs(bb.rating - rating) || aa.joinedAt - bb.joinedAt;
    });
    const opponent = waiting[0];
    if (opponent) {
      const other = opponent.deserializeAttachment();
      const matchId = crypto.randomUUID();
      const localWhite = Math.random() < 0.5;
      socket.serializeAttachment({ ...socket.deserializeAttachment(), matchId });
      opponent.serializeAttachment({ ...other, matchId });
      const you = { name, rating, control };
      const them = { name: other.name, rating: other.rating, control };
      socket.send(JSON.stringify({ type: 'paired', matchId, color: localWhite ? 'w' : 'b', opponent: them }));
      opponent.send(JSON.stringify({ type: 'paired', matchId, color: localWhite ? 'b' : 'w', opponent: you }));
      return;
    }
    if (sockets.filter(peer => !(peer.deserializeAttachment() || {}).matchId).length > MAX_WAITING) {
      socket.send(JSON.stringify({ type: 'error', message: 'The lobby is busy. Please try again shortly.' }));
      return socket.close(1013, 'Lobby full');
    }
    socket.send(JSON.stringify({ type: 'queued', rating, control }));
  }

  removeFromQueue(socket) {
    const data = socket.deserializeAttachment?.() || {};
    if (!data.matchId) return;
    const peer = this.state.getWebSockets().find(candidate => {
      const other = candidate.deserializeAttachment() || {};
      return other.matchId === data.matchId && other.session !== data.session;
    });
    if (peer) {
      try { peer.send(JSON.stringify({ type: 'opponent-left' })); } catch {}
    }
  }
}

