import {

  OpenRouter,

  stepCountIs,

  fromChatMessages,

  isToolResultEvent,

} from "@openrouter/agent";

import { createShadowTools } from "@shadow-agent/tools";
import { McpClientManager } from "@shadow-agent/mcp";

import type { Config } from "./config.js";
import {
  DEFAULT_AGENT_MODE,
  maxStepsForMode,
  maxStepsForWorkflowPhase,
  resolveToolsForMode,
  taskTypeForMode,
  type AgentMode,
} from "./agent-mode.js";
import { executeWithRetry } from "./execution/index.js";
import { createSpawnSubagentTool } from "./subagent/spawn-tool.js";
import { runWorkflow } from "./workflow/orchestrator.js";

import { ModelRouter, toReasoningConfig } from "./model-router/index.js";

import { getSystemPrompt } from "./system-prompt.js";

import { SessionStore } from "./session.js";
import {
  getIntegrationsSnapshot,
  loadIntegrationsPreferences,
  resolveMcpSearchRoots,
  updateIntegrationsPreferences,
} from "./integrations/index.js";
import type { IntegrationsPreferences } from "./integrations/types.js";

import type { AgentEvent, ChatOptions, FileAttachment, WorkflowPhase } from "./types.js";



export interface WorkflowPhaseParams {

  phase: WorkflowPhase;

  userMessage: string;

  sessionId: string;

  options: ChatOptions;

  planContext?: string;

}



export class ShadowAgent {

  private readonly config: Config;

  private readonly client: OpenRouter;

  private readonly sessionStore: SessionStore;

  private readonly tools: ReturnType<typeof createShadowTools>;

  private readonly modelRouter: ModelRouter;

  private mcpManager: McpClientManager | null = null;

  private mcpManagerPromise: Promise<McpClientManager> | null = null;



  constructor(config: Config) {

    this.config = config;

    this.client = new OpenRouter({ apiKey: config.apiKey });

    this.sessionStore = new SessionStore(config.sessionsDir);

    this.tools = createShadowTools({

      workspaceRoot: config.workspaceRoot,

      commandTimeoutMs: config.commandTimeoutMs ?? 120_000,

      dockerSandbox: config.dockerSandbox,

      unrestricted: config.unrestricted,

    });

    this.modelRouter = new ModelRouter();

  }



  get workspaceRoot(): string {
    return this.config.workspaceRoot;
  }

  private getMcpSearchRoots(): string[] {
    return resolveMcpSearchRoots({
      workspaceRoot: this.config.workspaceRoot,
      projectRoot: this.config.projectRoot,
    });
  }

  private async getMcpManager(): Promise<McpClientManager> {
    if (this.mcpManager) return this.mcpManager;
    if (!this.mcpManagerPromise) {
      this.mcpManagerPromise = McpClientManager.fromSearchRoots(this.getMcpSearchRoots());
    }
    this.mcpManager = await this.mcpManagerPromise;
    return this.mcpManager;
  }

  /** List MCP servers, skills, and saved preferences. */
  async getIntegrations(preferences?: IntegrationsPreferences) {
    return getIntegrationsSnapshot({
      workspaceRoot: this.config.workspaceRoot,
      projectRoot: this.config.projectRoot,
      skillsDir: this.config.skillsDir,
      preferences,
    });
  }

  /** Persist MCP/skill enablement preferences. */
  async saveIntegrationsPreferences(prefs: IntegrationsPreferences) {
    return updateIntegrationsPreferences(prefs);
  }

  /** Download catalog MCP npm packages without enabling or connecting servers. */
  async installMcpCatalog(options?: { serverIds?: string[]; force?: boolean }) {
    const { installMcpCatalog } = await import("./integrations/index.js");
    return installMcpCatalog(options);
  }

  private async resolveActiveTools(
    mode: AgentMode,
    enabledMcpServers?: string[],
    toolOptions?: {
      workflowPhase?: WorkflowPhase;
      includeSubagent?: boolean;
      onSubagent?: (task: string, label?: string, scope?: "readonly" | "full") => Promise<string>;
    },
  ) {
    const nativeTools = resolveToolsForMode(
      this.tools,
      mode,
      toolOptions?.workflowPhase,
    );

    let merged = nativeTools;

    if (
      toolOptions?.includeSubagent &&
      toolOptions.onSubagent &&
      nativeTools
    ) {
      const subTool = createSpawnSubagentTool((req) =>
        toolOptions.onSubagent!(req.task, req.label, req.scope),
      );
      merged = [...nativeTools, subTool] as unknown as typeof nativeTools;
    }

    if (mode === "ask" || !enabledMcpServers?.length) {
      return merged;
    }

    try {
      const manager = await this.getMcpManager();
      const { tools: mcpTools } = await manager.getToolsForServers(enabledMcpServers);
      if (!mcpTools.length) return merged;
      if (!merged) return mcpTools;
      return [...merged, ...mcpTools];
    } catch {
      return merged;
    }
  }

  /** List recent chat sessions for sidebar history. */
  async listSessions(limit = 40) {
    return this.sessionStore.list(limit);
  }

  /** Load a session by id (null if missing). */
  async getSession(sessionId: string) {
    return this.sessionStore.get(sessionId);
  }

  /** Build a context window usage snapshot for web/CLI display. */
  async getContextUsage(options: {
    sessionId?: string;
    model?: string;
    routingMode?: "auto" | "manual";
    maxContextMode?: boolean;
    pendingMessage?: string;
    mode?: AgentMode;
  } = {}) {
    const { buildContextUsage } = await import("./context-usage.js");
    const session = options.sessionId
      ? await this.sessionStore.get(options.sessionId)
      : null;

    const routingMode = options.routingMode ?? (options.model ? "manual" : "auto");
    const maxContextMode = options.maxContextMode ?? false;

    let model = options.model ?? this.config.model;

    if (!options.model && routingMode === "auto" && options.pendingMessage?.trim()) {
      const routing = this.modelRouter.route({
        message: options.pendingMessage,
        historyLength: session?.messages.length ?? 0,
        routingMode: "auto",
        defaultModel: this.config.model,
        maxContextMode,
      });
      model = routing.model;
    }

    return buildContextUsage({
      workspaceRoot: this.config.workspaceRoot,
      toolsConfig: {
        workspaceRoot: this.config.workspaceRoot,
        commandTimeoutMs: this.config.commandTimeoutMs,
        dockerSandbox: this.config.dockerSandbox,
        unrestricted: this.config.unrestricted,
      },
      model,
      maxContextMode,
      routingMode,
      mode: options.mode ?? DEFAULT_AGENT_MODE,
      messages: session?.messages.map((m) => ({
        role: m.role,
        content: m.content,
      })),
      pendingMessage: options.pendingMessage,
    });
  }

  async chat(

    userMessage: string,

    options: ChatOptions = {},

  ): Promise<{ sessionId: string; text: string }> {

    const mode = options.mode ?? DEFAULT_AGENT_MODE;

    if (mode === "workflow") {

      return runWorkflow(this, userMessage, options);

    }

    return this.runChatTurn(userMessage, options, mode);

  }



  /** Start a workflow session with the user's message persisted once. */

  async beginWorkflowSession(

    userMessage: string,

    sessionId?: string,

    attachments?: FileAttachment[],

  ): Promise<string> {

    const enrichedMessage = buildUserMessage(userMessage, attachments);

    const session = await this.sessionStore.getOrCreate(sessionId);

    await this.sessionStore.addMessage(session.id, {

      role: "user",

      content: enrichedMessage,

    });

    return session.id;

  }



  /** Persist the combined workflow output as the assistant reply. */

  async finalizeWorkflowSession(

    sessionId: string,

    combinedText: string,

  ): Promise<void> {

    await this.sessionStore.addMessage(sessionId, {

      role: "assistant",

      content: combinedText,

    });

  }



  /** Run one workflow phase (plan, execute, or verify). */

  async runWorkflowPhase(params: WorkflowPhaseParams): Promise<string> {

    const { phase, userMessage, sessionId, options } = params;

    const session = (await this.sessionStore.get(sessionId))!;

    const baseHistory = this.sessionStore.toOpenRouterMessages(session);



    return this.runModelTurn({

      userMessage,

      mode: "workflow",

      options,

      history: baseHistory,

      workflowPhase: phase,

      maxSteps: maxStepsForWorkflowPhase(phase, this.config.maxSteps),

      includeSubagent: phase === "execute",

    });

  }



  private async runChatTurn(
    userMessage: string,
    options: ChatOptions,
    mode: AgentMode,
  ): Promise<{ sessionId: string; text: string }> {
    const enrichedMessage = buildUserMessage(userMessage, options.attachments);
    const session = await this.sessionStore.getOrCreate(options.sessionId);

    await this.sessionStore.addMessage(session.id, {
      role: "user",
      content: enrichedMessage,
    });

    const updatedSession = (await this.sessionStore.get(session.id))!;
    const history = this.sessionStore.toOpenRouterMessages(updatedSession);

    const text = await this.runModelTurn({
      userMessage,
      mode,
      options,
      history,
      maxSteps: maxStepsForMode(mode, this.config.maxSteps),
      includeSubagent: mode === "agent",
      persistSessionId: session.id,
    });

    options.onEvent?.({ type: "done", text });
    return { sessionId: session.id, text };
  }

  private async runSubagent(
    task: string,
    label: string | undefined,
    scope: "readonly" | "full" | undefined,
    parentOptions: ChatOptions,
  ): Promise<string> {
    const id = crypto.randomUUID();
    const subLabel = label ?? "Subagent";
    parentOptions.onEvent?.({
      type: "subagent_start",
      id,
      label: subLabel,
      task,
    });
    parentOptions.onEvent?.({
      type: "status",
      level: "info",
      message: `Subagent «${subLabel}» started`,
    });

    try {
      const subMode = scope === "readonly" ? "plan" : "agent";
      const text = await this.runModelTurn({
        userMessage: task,
        mode: subMode,
        options: {
          ...parentOptions,
          onEvent: (event) => {
            if (event.type === "tool_start") {
              parentOptions.onEvent?.({
                type: "status",
                level: "info",
                message: `[${subLabel}] ${event.name}`,
              });
            }
          },
        },
        history: [],
        maxSteps: Math.min(18, this.config.maxSteps),
        includeSubagent: false,
      });

      parentOptions.onEvent?.({
        type: "subagent_end",
        id,
        status: "done",
        summary: text.slice(0, 400),
      });
      parentOptions.onEvent?.({
        type: "status",
        level: "success",
        message: `Subagent «${subLabel}» finished`,
      });
      return text;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      parentOptions.onEvent?.({
        type: "subagent_end",
        id,
        status: "error",
        summary: message,
      });
      throw err;
    }
  }

  private async runModelTurn(params: {
    userMessage: string;
    mode: AgentMode;
    options: ChatOptions;
    history: Array<{ role: "user" | "assistant"; content: string }>;
    maxSteps: number;
    workflowPhase?: WorkflowPhase;
    includeSubagent?: boolean;
    persistSessionId?: string;
  }): Promise<string> {
    const {
      userMessage,
      mode,
      options,
      history,
      maxSteps,
      workflowPhase,
      includeSubagent,
      persistSessionId,
    } = params;

    const prefs = await loadIntegrationsPreferences();
    const enabledMcpServers =
      options.enabledMcpServers ?? prefs.enabledMcpServers;
    const enabledSkills = options.enabledSkills ?? prefs.enabledSkills;

    const systemPrompt = await getSystemPrompt(this.config.workspaceRoot, mode, {
      enabledSkills,
      skillsDir: this.config.skillsDir,
      workflowPhase,
    });

    const routingMode =
      options.routingMode ?? (options.model ? "manual" : "auto");
    const forcedTask = taskTypeForMode(mode);

    const routing = this.modelRouter.route({
      message: userMessage,
      historyLength: history.length,
      hasAttachments: Boolean(options.attachments?.length),
      maxContextMode: options.maxContextMode,
      modelOverride: options.model,
      thinkingLevelOverride: options.thinkingLevel,
      routingMode,
      defaultModel: this.config.model,
      forcedTaskType: forcedTask,
    });

    const activeTools = await this.resolveActiveTools(mode, enabledMcpServers, {
      workflowPhase,
      includeSubagent,
      onSubagent: includeSubagent
        ? (task, label, scope) => this.runSubagent(task, label, scope, options)
        : undefined,
    });

    options.onEvent?.({
      type: "routing",
      model: routing.model,
      thinkingLevel: routing.thinkingLevel,
      rationale: routing.rationale,
      taskType: routing.taskType,
      complexity: routing.complexity,
    });

    if (persistSessionId) {
      const contextSnapshot = await this.getContextUsage({
        sessionId: persistSessionId,
        model: routing.model,
        routingMode,
        maxContextMode: routing.maxContextMode,
        mode,
      });

      options.onEvent?.({
        type: "context_usage",
        totalTokens: contextSnapshot.totalTokens,
        baselineTokens: contextSnapshot.baselineTokens,
        maxTokens: contextSnapshot.maxTokens,
        percentFull: contextSnapshot.percentFull,
        model: contextSnapshot.model,
        modelName: contextSnapshot.modelName,
        routingMode: contextSnapshot.routingMode,
        maxContextMode: contextSnapshot.maxContextMode,
        segments: contextSnapshot.segments,
      });
    }

    const messages =
      workflowPhase && history.length > 0
        ? [...history, { role: "user" as const, content: userMessage }]
        : history.length > 0
          ? history
          : [{ role: "user" as const, content: userMessage }];

    const modelInput = fromChatMessages(messages);

    try {
      const { result, modelUsed } = await executeWithRetry({
        model: routing.model,
        fallbackModels: routing.fallbackModels,
        onAttempt: (info) => {
          if (info.error && info.attempt > 0) {
            options.onEvent?.({
              type: "fallback",
              fromModel: routing.model,
              toModel: info.model,
              reason: info.error.message,
            });
          }
        },
        run: async (model, _attempt, execOpts) => {
          const reasoning = execOpts.stripReasoning
            ? undefined
            : toReasoningConfig(routing.thinkingLevel);

          const callResult = this.client.callModel({
            model,
            instructions: systemPrompt,
            input: modelInput,
            ...(activeTools ? { tools: activeTools } : {}),
            reasoning,
            stopWhen: stepCountIs(maxSteps),
          });

          return consumeModelResult(callResult, options.onEvent, maxSteps);
        },
      });

      if (modelUsed !== routing.model) {
        options.onEvent?.({
          type: "fallback",
          fromModel: routing.model,
          toModel: modelUsed,
          reason: "Recovered via fallback model",
        });
      }

      if (persistSessionId) {
        await this.sessionStore.addMessage(persistSessionId, {
          role: "assistant",
          content: result.text,
        });
      }

      return result.text;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      options.onEvent?.({ type: "error", message });
      throw err;
    }
  }

}



interface ModelRunResult {

  text: string;

}



async function consumeModelResult(
  result: ReturnType<OpenRouter["callModel"]>,
  onEvent?: (event: AgentEvent) => void,
  maxSteps = 50,
): Promise<ModelRunResult> {
  let fullText = "";
  const toolNames = new Map<string, string>();
  let stepCount = 0;

  const textTask = (async () => {
    for await (const delta of result.getTextStream()) {
      fullText += delta;
      onEvent?.({ type: "text", delta });
    }
  })();

  const reasoningTask = (async () => {
    try {
      for await (const delta of result.getReasoningStream()) {
        onEvent?.({ type: "reasoning", delta });
      }
    } catch {
      // Reasoning stream not supported for all models
    }
  })();

  const toolCallsTask = (async () => {
    for await (const toolCall of result.getToolCallsStream()) {
      toolNames.set(toolCall.id, toolCall.name);
      stepCount += 1;
      onEvent?.({
        type: "step",
        step: stepCount,
        maxSteps,
        label: toolCall.name,
      });
      onEvent?.({
        type: "tool_start",
        id: toolCall.id,
        name: toolCall.name,
        args: toolCall.arguments,
      });
    }
  })();

  const toolResultsTask = (async () => {
    for await (const event of result.getFullResponsesStream()) {
      if (isToolResultEvent(event)) {
        onEvent?.({
          type: "tool_end",
          id: event.toolCallId,
          name: toolNames.get(event.toolCallId) ?? "tool",
          result: event.result,
        });
      }
    }
  })();

  await Promise.all([textTask, reasoningTask, toolCallsTask, toolResultsTask]);

  const finalText = fullText || (await result.getText());
  return { text: finalText };
}



function buildUserMessage(

  message: string,

  attachments?: FileAttachment[],

): string {

  if (!attachments?.length) return message;



  const fileList = attachments

    .map((f) => `- ${f.name} → workspace/${f.path}`)

    .join("\n");



  return `${message}\n\n---\nUploaded files (use read_file to inspect):\n${fileList}`;

}



export { loadConfig } from "./config.js";

export type { Config } from "./config.js";

export type { AgentEvent, ChatOptions, ChatMessage, Session } from "./types.js";

export { SHADOW_AGENT_SYSTEM_PROMPT } from "./system-prompt.js";

export {

  ModelRouter,

  classifyTask,

  recommendThinkingLevel,

  toReasoningConfig,

  MODEL_CATALOG,

  DEFAULT_MODEL_ID,

} from "./model-router/index.js";

export type {

  RoutingDecision,

  RoutingRequest,

  TaskType,

  Complexity,

  BuildingType,

  ThinkingLevel,

  RoutingMode,

} from "./model-router/index.js";

export { classifyApiError, executeWithRetry } from "./execution/index.js";


