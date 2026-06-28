export async function loader() {
  console.log("Health check request received");
  return Response.json({ status: "ok" });
}
