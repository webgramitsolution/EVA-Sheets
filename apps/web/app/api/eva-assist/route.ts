import { answerInquiry } from "../../../lib/eva-assist-knowledge";

export async function POST(request: Request) {
  const body = await request.text();
  if (body.length > 4000) return Response.json({error:"Message is too long."},{status:413});
  try {
    const input = JSON.parse(body);
    if (typeof input?.message !== "string" || !input.message.trim() || input.message.length > 800) {
      return Response.json({error:"Enter a message of 1 to 800 characters."},{status:400});
    }
    return Response.json(answerInquiry(input.message.trim()));
  } catch {
    return Response.json({error:"Invalid message."},{status:400});
  }
}
