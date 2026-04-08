export const registerSocketHandlers = (io) => {
  io.on("connection", (socket) => {
    socket.on("join-role", (role) => {
      socket.join(role);
    });

    socket.on("disconnect", () => {
      console.log(`Socket disconnected: ${socket.id}`);
    });
  });
};

export const emitQueueUpdated = (io, payload) => {
  io.emit("queue:updated", payload);
};

export const emitEmergencyCreated = (io, payload) => {
  io.to("doctor").to("admin").emit("emergency:created", payload);
};
