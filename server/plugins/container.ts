export default defineNitroPlugin((nitroApp) => {
  // Build the container at startup so that invalid configuration stops the server immediately.
  const container = useContainer();

  nitroApp.hooks.hook('close', () => container.dispose());
});
