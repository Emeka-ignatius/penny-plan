import { savePushSubscription } from '@/actions/push-notifications';

export default async function POST(req: Request) {
  try {
    const {subcription, userId} = await req.json();
    const result = await savePushSubscription(userId, subcription);
    return new Response(JSON.stringify(result), {status: 200});
  } catch (error) {
    return new Response(JSON.stringify({ success: false, message: "Error saving subscription" }), { status: 500 });
  }
}
