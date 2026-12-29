import { forwardCrm, type Context } from "../../../../lib/crm-proxy";

function forward(request: Request, context: Context) {
  return forwardCrm(request, context, "auth");
}

export { forward as GET, forward as POST };
