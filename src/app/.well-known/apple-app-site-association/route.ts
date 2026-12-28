import { appleAppSiteAssociation } from "@/lib/auth/native-apps";

export function GET(request: Request): Response {
  return appleAppSiteAssociation(request.headers.get("host"));
}
