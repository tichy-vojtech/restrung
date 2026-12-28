export default defineEventHandler(async (event) => {
  const report = await useContainer().health.check();

  setResponseHeader(event, 'Cache-Control', 'no-store');
  if (report.status !== 'ok') {
    setResponseStatus(event, 503);
  }

  return report;
});
