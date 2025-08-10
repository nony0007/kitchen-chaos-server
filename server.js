const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

let players = {};

io.on('connection', (socket) => {
  console.log('Player connected', socket.id);

  socket.on('join', (data) => {
    players[socket.id] = { id: socket.id, name: data.name, x: 0, z: 0 };
    socket.emit('init', { players });
    socket.broadcast.emit('playerJoined', players[socket.id]);
  });

  socket.on('move', (pos) => {
    if (players[socket.id]) {
      players[socket.id].x = pos.x;
      players[socket.id].z = pos.z;
      socket.broadcast.emit('playerMoved', players[socket.id]);
    }
  });

  socket.on('disconnect', () => {
    delete players[socket.id];
    socket.broadcast.emit('playerLeft', socket.id);
  });
});

server.listen(3000, () => console.log('Server running on port 3000'));
