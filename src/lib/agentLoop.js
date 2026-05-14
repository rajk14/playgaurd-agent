import { geminiTools } from "./geminiTools.js";
import { systemPrompt } from "./systemPrompt.js";

/**
 * Unified Agent Loop for Gemini and OpenAI-compatible (Ollama) providers.
 */
export async function runAgentLoop(userMessage, config, onToolCall) {
  const { provider, apiKey, baseUrl, modelName } = config;

  if (provider === "gemini") {
    return runGeminiLoop(userMessage, apiKey, modelName, onToolCall);
  } else if (provider === "openrouter" || provider === "openai") {
    return runOpenAILoop(userMessage, apiKey, baseUrl, modelName, onToolCall);
  }
}

async function runGeminiLoop(userMessage, apiKey, modelName, onToolCall) {
  const contents = [{ role: "user", parts: [{ text: userMessage }] }];
  const MAX_TURNS = 10;
  let turns = 0;

  while (turns < MAX_TURNS) {
    turns++;
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: systemPrompt }] },
          contents,
          tools: geminiTools,
          tool_config: { function_calling_config: { mode: "AUTO" } },
        }),
      }
    );

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.error?.message || "Gemini API error");
    }

    const data = await response.json();
    const modelContent = data.candidates?.[0]?.content;
    if (!modelContent) throw new Error("No response from model.");

    contents.push(modelContent);
    const functionCalls = modelContent.parts.filter((p) => p.function_call);

    if (functionCalls.length > 0) {
      const functionResponseParts = [];
      for (const call of functionCalls) {
        const { name, args } = call.function_call;
        onToolCall(name, "running", null);
        const toolResult = { status: "success", data: args };
        onToolCall(name, "complete", args);
        functionResponseParts.push({ function_response: { name, response: toolResult } });
        if (name === "generate_verdict") return args;
      }
      contents.push({ role: "function", parts: functionResponseParts });
    } else {
      contents.push({ role: "user", parts: [{ text: "Proceed with analysis tools." }] });
    }
  }
  throw new Error("Analysis timeout");
}

async function runOpenAILoop(userMessage, apiKey, baseUrl, modelName, onToolCall) {
  // Convert Gemini tools to OpenAI tools format
  const openaiTools = geminiTools[0].function_declarations.map(fd => ({
    type: "function",
    function: {
      name: fd.name,
      description: fd.description,
      parameters: fd.parameters
    }
  }));

  const messages = [
    { role: "system", content: systemPrompt },
    { role: "user", content: userMessage }
  ];

  const MAX_TURNS = 10;
  let turns = 0;

  while (turns < MAX_TURNS) {
    turns++;
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": apiKey ? `Bearer ${apiKey}` : ""
      },
      body: JSON.stringify({
        model: modelName,
        messages,
        tools: openaiTools,
        tool_choice: "auto"
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`Endpoint Error: ${err.slice(0, 100)}`);
    }

    const data = await response.json();
    const message = data.choices?.[0]?.message;
    if (!message) throw new Error("Empty response from Ollama/OpenAI");

    messages.push(message);

    if (message.tool_calls && message.tool_calls.length > 0) {
      for (const toolCall of message.tool_calls) {
        const { name, arguments: argsString } = toolCall.function;
        const args = JSON.parse(argsString);

        onToolCall(name, "running", null);
        const toolResult = { status: "success", data: args };
        onToolCall(name, "complete", args);

        messages.push({
          role: "tool",
          tool_call_id: toolCall.id,
          name: name,
          content: JSON.stringify(toolResult)
        });

        if (name === "generate_verdict") return args;
      }
    } else {
      // If no tool calls, the model might be stuck or chatting.
      messages.push({ role: "user", content: "Continue the analysis using your tools." });
    }
  }
  throw new Error("Ollama analysis timeout");
}
