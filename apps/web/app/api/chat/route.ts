import { config as loadDotenv } from "dotenv";

import path from "node:path";

import type { AgentEvent, ThinkingLevel, RoutingMode, AgentMode } from "@shadow-agent/core";
import { isValidAgentMode } from "@shadow-agent/core";



loadDotenv({ path: path.resolve(process.cwd(), "../../.env") });

loadDotenv({ path: path.resolve(process.cwd(), ".env") });

loadDotenv();



export const runtime = "nodejs";

export const dynamic = "force-dynamic";



function encodeSSE(data: unknown): string {

  return `data: ${JSON.stringify(data)}\n\n`;

}



export async function POST(request: Request): Promise<Response> {

  const { ShadowAgent, loadConfig } = await import("@shadow-agent/core");



  let body: {

    message?: string;

    sessionId?: string;

    model?: string;

    thinkingLevel?: ThinkingLevel;

    routingMode?: RoutingMode;

    maxContextMode?: boolean;

    mode?: AgentMode;

    attachments?: Array<{ path: string; name: string }>;

    enabledMcpServers?: string[];

    enabledSkills?: string[];

  };

  try {

    body = await request.json();

  } catch {

    return new Response("Invalid JSON", { status: 400 });

  }



  const {

    message,

    sessionId,

    model,

    thinkingLevel,

    routingMode,

    maxContextMode,

    mode: bodyMode,

    attachments,

    enabledMcpServers,

    enabledSkills,

  } = body;

  if (!message?.trim()) {

    return new Response("Message is required", { status: 400 });

  }

  const mode =
    bodyMode && isValidAgentMode(bodyMode) ? bodyMode : undefined;



  let config;

  try {

    config = loadConfig({

      workspaceRoot: path.resolve(process.cwd(), "../../workspace"),

      projectRoot: path.resolve(process.cwd(), "../.."),

    });

  } catch (err) {

    const msg = err instanceof Error ? err.message : "Config error";

    return new Response(msg, { status: 500 });

  }



  const agent = new ShadowAgent(config);

  const encoder = new TextEncoder();



  const stream = new ReadableStream({

    async start(controller) {

      const send = (

        event: AgentEvent | { type: "session"; sessionId: string },

      ) => {

        controller.enqueue(encoder.encode(encodeSSE(event)));

      };



      try {

        const result = await agent.chat(message, {

          sessionId,

          model,

          thinkingLevel,

          routingMode,

          maxContextMode,

          mode,

          attachments,

          enabledMcpServers,

          enabledSkills,

          onEvent: (event) => {

            send(event);

          },

        });



        send({ type: "session", sessionId: result.sessionId });

        controller.enqueue(encoder.encode("data: [DONE]\n\n"));

      } catch (err) {

        const msg = err instanceof Error ? err.message : "Unknown error";

        send({ type: "error", message: msg });

      } finally {

        controller.close();

      }

    },

  });



  return new Response(stream, {

    headers: {

      "Content-Type": "text/event-stream",

      "Cache-Control": "no-cache",

      Connection: "keep-alive",

    },

  });

}

