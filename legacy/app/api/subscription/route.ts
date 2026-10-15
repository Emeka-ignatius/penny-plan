import { savePushSubscription } from '@/actions/push-notifications';

export async function POST(req: Request) {
  try {
    const body =  await req.json();
    const {subscription, userId} = body;

    if (!subscription || !subscription.endpoint) {
      throw new Error("Invalid subscription object received");
  }

    const result = await savePushSubscription(userId, subscription);
    return new Response(JSON.stringify(result), {status: 200});

  } catch (error) {
    return new Response(JSON.stringify({ success: false, message: "Error saving subscription" }), 
    { status: 500 });
  }
}
