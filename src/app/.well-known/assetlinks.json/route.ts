import { assetLinks } from "@/lib/auth/native-apps";

export function GET(request: Request): Response {
  return assetLinks(request.headers.get("host"));
}
