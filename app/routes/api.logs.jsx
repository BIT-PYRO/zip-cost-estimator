export async function loader() {
  return Response.json(globalThis.appLogs || []);
}
