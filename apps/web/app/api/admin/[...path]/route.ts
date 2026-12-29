import { forwardCrm, type Context } from "../../../../lib/crm-proxy";

function forward(request: Request, context: Context) {
  return forwardCrm(request, context, "admin");
}

export { forward as GET, forward as POST, forward as PUT, forward as PATCH, forward as DELETE };
