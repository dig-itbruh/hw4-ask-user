import { Type } from "@sinclair/typebox";
import type { ExtensionAPI } from "@mariozechner/pi-coding-agent";
import { consultUser } from "./consult-user.mjs";

// Describe what the agent can pass to the tool.
const paras = Type.Object({
    question: Type.String({
        description: "The decision or question to ask the human.",
    }),
    options: Type.Optional(
        Type.Array(Type.String(), {
            description: "Suggested answers; the human may also provide a custom answer.",
        })
    ),
});

// Ask the person and return the result to the agent.
const askUser = async (
    _id: string,
    params: { question: string; options?: string[] },
    _signal: AbortSignal | undefined,
    _update: unknown,
    ctx: any
) => {
    const result = await consultUser(params, ctx);
    return {
        content: [{ type: "text" as const, text: JSON.stringify(result) }],
        details: result,
    };
};

export default function (pi: ExtensionAPI) {
    pi.registerTool({
        name: "ask_user",
        label: "Ask User",
        description: "Ask the human to resolve a decision. If cancelled or unavailable, do not infer a decision.",
        parameters: paras,
        execute: askUser,
    });
}