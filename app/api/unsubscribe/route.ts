import { removePushSubscription } from "@/actions/push-notifications";

export async function POST(req: Request) {
  try {
    const { endpoint } = await req.json();
    const result = await removePushSubscription(endpoint);
    return new Response(JSON.stringify(result), { status: 200 });
  } catch (error) {
    return new Response(JSON.stringify({ success: false, message: "Error removing subscription" }), { status: 500 });
  }
}
