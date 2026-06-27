import { AVAILABLE_MODELS, DEFAULT_MODEL } from "@/lib/models";

export const runtime = "nodejs";

export async function GET(): Promise<Response> {
  return Response.json({
    models: AVAILABLE_MODELS,
    defaultModel: DEFAULT_MODEL,
  });
}
