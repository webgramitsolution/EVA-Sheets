import { answerInquiry } from "../../../lib/eva-assist-knowledge";
import { findAssistProducts } from "../../../lib/eva-assist-products";

export async function POST(request: Request) {
  const body = await request.text();
  if (body.length > 4000) return Response.json({error:"Message is too long."},{status:413});
  let message: string;
  try {
    const input = JSON.parse(body);
    if (typeof input?.message !== "string" || !input.message.trim() || input.message.length > 800) {
      return Response.json({error:"Enter a message of 1 to 800 characters."},{status:400});
    }
    message = input.message.trim();
  } catch {
    return Response.json({error:"Invalid message."},{status:400});
  }
  const answer = answerInquiry(message);
  const custom = /\b(custom|bespoke|cut to size|drawing|made to order)\b|कस्टम/i.test(message);
  const reply = answer.quote || custom
    ? {...answer, link:{label:"Request a Quote",href:"/request-quote"}}
    : answer;
  if (/^(get a quote|request a quote|quote)[.!]?$/i.test(message)) return Response.json(reply);
  if (/certif|\biso\b|test report|\bcontact\b/.test(message.toLowerCase())) return Response.json(reply);
  const search = /\b(eva|rubber|foam|nitrile|anti[- ]?skid|co[- ]?polymer|custom[- ]?cut|products?|search|find|black|sheet|sheets|automotive|footwear|packaging|construction)\b|दिखाओ|ईवीए|रबर|फोम/i.test(message);
  if (!search) return Response.json(reply);
  const matches = await findAssistProducts(message,/^(product inquiry|products?|show (?:me )?(?:all )?products)$/i.test(message));
  if (!matches.products.length) return Response.json({
    ...reply, text:reply.text+" I didn’t find a matching product listing for that search.",
  });
  return Response.json({
    ...reply,
    text:reply.text+(matches.unverified
      ?" The listings below are related options. Their published details do not confirm the requested thickness or colour."
      :" Here are related listings from the EVA Rubber catalogue."),
    products:matches.products,
  });
}
