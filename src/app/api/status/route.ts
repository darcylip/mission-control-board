export async function GET() {
return Response.json({
agent: "Jarvis",
status: "Online",
mode: "Business",
lastSeen: new Date().toISOString(),
});
}
