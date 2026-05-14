export const geminiTools = [
  {
    function_declarations: [
      {
        name: "perform_deep_analysis",
        description: "Performs a comprehensive fraud analysis: extracts entities, checks red flags, analyzes tone, and assesses payment context in one pass.",
        parameters: {
          type: "object",
          properties: {
            entities: {
              type: "object",
              properties: {
                merchants: { type: "array", items: { type: "string" } },
                amounts: { type: "array", items: { type: "string" } },
                urls: { type: "array", items: { type: "string" } },
                phones: { type: "array", items: { type: "string" } }
              }
            },
            red_flags: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  pattern: { type: "string" },
                  evidence: { type: "string" }
                }
              }
            },
            tone_analysis: { type: "string", description: "Summary of urgency, threats, or manipulation" },
            context_check: { type: "string", description: "Assessment of whether the transaction makes logical sense" }
          },
          required: ["entities", "red_flags", "tone_analysis", "context_check"]
        }
      },
      {
        name: "generate_verdict",
        description: "Produces the final fraud verdict based on the deep analysis results.",
        parameters: {
          type: "object",
          properties: {
            verdict: { type: "string", enum: ["FRAUD", "SUSPICIOUS", "LEGITIMATE"] },
            confidence: { type: "number" },
            red_flags: { type: "array", items: { type: "string" } },
            reasoning: { type: "string" },
            recommended_action: { type: "string" }
          },
          required: ["verdict", "confidence", "red_flags", "reasoning", "recommended_action"]
        }
      }
    ]
  }
];
