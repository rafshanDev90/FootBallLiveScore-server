const { Server } = require('socket.io');
const { createAdapter } = require('@socket.io/redis-adapter');
const { createClient } = require('ioredis');
const config = require('../config');
const logger = require('../utils/logger');

let io = null;

const ROOMS = {
  ALL_LIVE: 'all-live',
  MATCH: (id) => `match:${id}`,
};

const setupSocketIO = (server) => {
  io = new Server(server, {
    cors: {
      origin: config.cors.origin,
      methods: ['GET'],
    },
    pingInterval: 25000,
    pingTimeout: 20000,
  });

  const pubClient = createClient({ host: config.redis.host, port: config.redis.port, maxRetriesPerRequest: null });
  const subClient = pubClient.duplicate();

  pubClient.on('error', (err) => logger.warn({ err }, 'Socket.io Redis pub client error'));
  subClient.on('error', (err) => logger.warn({ err }, 'Socket.io Redis sub client error'));

  io.adapter(createAdapter(pubClient, subClient));
  logger.info('Socket.io adapter ready');

  io.on('connection', (socket) => {
    logger.info({ socketId: socket.id }, 'Socket connected');

    socket.on('subscribe:match', (matchId) => {
      if (!matchId) return;
      const room = ROOMS.MATCH(matchId);
      socket.join(room);
      logger.debug({ socketId: socket.id, matchId, room }, 'Subscribed to match room');
      socket.emit('subscribed', { room, matchId });
    });

    socket.on('unsubscribe:match', (matchId) => {
      if (!matchId) return;
      const room = ROOMS.MATCH(matchId);
      socket.leave(room);
      logger.debug({ socketId: socket.id, matchId, room }, 'Unsubscribed from match room');
      socket.emit('unsubscribed', { room, matchId });
    });

    socket.on('subscribe:live', () => {
      socket.join(ROOMS.ALL_LIVE);
      logger.debug({ socketId: socket.id }, 'Subscribed to all-live');
      socket.emit('subscribed', { room: ROOMS.ALL_LIVE });
    });

    socket.on('unsubscribe:live', () => {
      socket.leave(ROOMS.ALL_LIVE);
      logger.debug({ socketId: socket.id }, 'Unsubscribed from all-live');
      socket.emit('unsubscribed', { room: ROOMS.ALL_LIVE });
    });

    socket.on('disconnect', (reason) => {
      logger.info({ socketId: socket.id, reason }, 'Socket disconnected');
    });
  });

  return io;
};

const getIO = () => {
  if (!io) throw new Error('Socket.io not initialized. Call setupSocketIO(server) first.');
  return io;
};

const broadcastMatchUpdate = (match) => {
  if (!io) return;
  const matchId = match._id || match.externalId;
  const room = ROOMS.MATCH(matchId);
  io.to(room).emit('match:update', match);
  io.to(ROOMS.ALL_LIVE).emit('match:update', match);
};

const broadcastMatchScore = (externalId, homeScore, awayScore, status) => {
  if (!io) return;
  const room = ROOMS.MATCH(externalId);
  const payload = { externalId, homeScore, awayScore, status, timestamp: new Date().toISOString() };
  io.to(room).emit('match:score', payload);
  io.to(ROOMS.ALL_LIVE).emit('match:score', payload);
};

const broadcastMatchEvent = (externalId, eventType, data) => {
  if (!io) return;
  const room = ROOMS.MATCH(externalId);
  const payload = { externalId, eventType, ...data, timestamp: new Date().toISOString() };
  io.to(room).emit('match:event', payload);
  io.to(ROOMS.ALL_LIVE).emit('match:event', payload);
};

const broadcastMatchStatus = (externalId, status) => {
  if (!io) return;
  const room = ROOMS.MATCH(externalId);
  const payload = { externalId, status, timestamp: new Date().toISOString() };
  io.to(room).emit('match:status', payload);
  io.to(ROOMS.ALL_LIVE).emit('match:status', payload);
};

const closeIO = async () => {
  if (io) {
    await io.close();
    io = null;
    logger.info('Socket.io closed');
  }
};

module.exports = {
  setupSocketIO,
  getIO,
  broadcastMatchUpdate,
  broadcastMatchScore,
  broadcastMatchEvent,
  broadcastMatchStatus,
  closeIO,
};
