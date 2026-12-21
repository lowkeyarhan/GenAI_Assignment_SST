export function resolvePort(defaultPort) {
  const port = Number(process.env.PORT ?? defaultPort);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535.');
  }
  return port;
}

export function startServer(app, port) {
  const server = app.listen(port, () => {
    console.info(`Server listening on http://localhost:${port}`);
  });

  function shutdown(signal) {
    console.info(`${signal} received. Closing HTTP server...`);
    server.close((error) => {
      if (error) {
        console.error('Failed to close server cleanly:', error.message);
        process.exitCode = 1;
      }
    });
  }

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));

  return server;
}
