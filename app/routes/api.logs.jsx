export async function loader() {
  return Response.json(global.appLogs || []);
}
