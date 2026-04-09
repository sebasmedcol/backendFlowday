let ioInstance = null;

export const setSocketServer = (io) => {
  ioInstance = io;
};

export const emitToBoard = (boardId, event, payload) => {
  if (!ioInstance) return;
  ioInstance.to(`board:${boardId}`).emit(event, payload);
};

export const emitToUser = (userId, event, payload) => {
  if (!ioInstance) return;
  ioInstance.to(`user:${userId}`).emit(event, payload);
};

export const registerSocketHandlers = (io) => {
  io.on("connection", (socket) => {
    socket.on("board:join", (boardId) => {
      socket.join(`board:${boardId}`);
    });

    socket.on("user:join", (userId) => {
      socket.join(`user:${userId}`);
    });

    socket.on("disconnect", () => {
      // conexion cerrada
    });
  });
};
