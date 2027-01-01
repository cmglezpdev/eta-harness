# 10. Call Anthropic directly, without the AI Gateway

- Status: accepted
- Date: 2027-01-01

## Context

[ADR 0003](0003-vercel-ai-sdk-and-ai-gateway.md) made two choices. It chose the Vercel AI SDK, and it reached every model through the AI Gateway. The gateway gave me many providers behind one interface, so I could compare them.

My Claude Max plan includes $100 of API credits each month. Those credits pay for the Claude API. Calls that the gateway bills to its own credits don't use them.

## Decision

Every model call goes to Anthropic's API through the `@ai-sdk/anthropic` provider, with the key in `ANTHROPIC_API_KEY`. The [catalog](../../apps/server/src/domain/models.ts) has three models: Claude Sonnet 5.6, which is the default, Claude Haiku 5.5 and Claude Opus 5.6. Haiku also writes the chat titles.

This record replaces the gateway half of ADR 0003. The AI SDK stays.

## Why

The credits are already part of a plan I pay for. Comparing providers is not what I want to learn now.

Direct calls also remove one network hop and one vendor, which ADR 0003 listed as a cost of the gateway.

## Alternatives I considered

My own Anthropic key inside the gateway. I tried it with two models. The gateway could still send a Claude model to Bedrock or Vertex unless each request restricted the provider. It could also retry on Vercel's keys when mine failed, unless I turned off a setting in its dashboard. Both cases spend gateway credits.

The Anthropic SDK in place of the AI SDK. ADR 0003 rejects it because it leaves the stream to the frontend for me to write. That reason still holds.

## Consequences

Only Claude models are available. Another provider needs its own AI SDK package and its own key.

Every cost is an estimate from the catalog prices, because Anthropic's API reports tokens and not dollars. The prices need an edit when Anthropic changes them. Haiku has two price levels, and a call with more than 100,000 input tokens pays the higher one for all its tokens. Messages saved before this change keep the cost that the gateway reported.

Anthropic ties each thinking block to the exact history before it. If a later request changes that history, the API drops the block or rejects the request. The SDK changed the history in two cases, and the server now prevents both:

- The model read a tool's error as `Error: message`, and the chat stored `message`. [`chat-turns.ts`](../../apps/server/src/application/chat-turns.ts) sets `redactToolErrors: false`, so the chat stores what the model read.
- The SDK marked a denied tool call as an error only from the next turn on. A middleware in [`agent.ts`](../../apps/server/src/infrastructure/ai/agent.ts) marks it as an error from the first turn.

Chats saved with other models still open, and they continue with Sonnet. Their old reasoning does not reach the model. Anthropic drops thinking that another organization's key produced, and the provider skips reasoning from other vendors.

The `bash` tool inherits the server's environment, so a command can read `ANTHROPIC_API_KEY`.
