import test from "node:test";
import assert from "node:assert/strict";
import { consultUser } from "./consult-user.mjs";

const question = "Which format?";
const params = { question, options: ["JSON", "CSV"] };
const cancelled = { status: "cancelled", answer: null };

test("returns the selected option without asking for text", async () => {
  const context = { hasUI: true, ui: {} };
  context.ui.select = async (title, choices) => {
    assert.equal(title, question);
    assert.deepEqual(choices, ["JSON", "CSV", "Other (type an answer)"]);
    return "CSV";
  };
  context.ui.input = async () => {
    throw new Error("input should not be called");
  };
  const result = await consultUser(params, context);
  assert.deepEqual(result, { status: "answered", answer: "CSV", source: "option" });
});

test("accepts a custom answer after Other", async () => {
  const context = { hasUI: true, ui: {} };
  context.ui.select = async (_title, choices) => choices.at(-1);
  context.ui.input = async (title) => {
    assert.equal(title, question);
    return "  YAML  ";
  };
  const result = await consultUser(params, context);
  assert.deepEqual(result, { status: "answered", answer: "YAML", source: "custom" });
});

test("supports free text when no options are supplied", async () => {
  const context = { hasUI: true, ui: {} };
  context.ui.input = async () => "Markdown";
  const result = await consultUser({ question }, context);
  assert.deepEqual(result, { status: "answered", answer: "Markdown", source: "custom" });
});

test("cancelled selection supplies no decision", async () => {
  const context = { hasUI: true, ui: {} };
  context.ui.select = async () => undefined;
  context.ui.input = async () => { throw new Error("unexpected input"); };
  const result = await consultUser(params, context);
  assert.deepEqual(result, cancelled);
});

test("cancelled or blank custom answers supply no decision", async () => {
  const answers = [undefined, "", "   "];
  for (const answer of answers) {
    const context = { hasUI: true, ui: {} };
    context.ui.select = async (_title, choices) => choices.at(-1);
    context.ui.input = async () => answer;
    const result = await consultUser(params, context);
    assert.deepEqual(result, cancelled);
  }

});

test("unavailable UI does not attempt a dialog or infer an answer", async () => {
  const context = { hasUI: false, ui: {} };
  context.ui.select = async () => { throw new Error("unexpected dialog"); };
  const result = await consultUser(params, context);
  assert.deepEqual(result, { status: "unavailable", answer: null });
});

test("an option matching the Other label remains selectable", async () => {
  const context = { hasUI: true, ui: {} };
  const options = ["Other (type an answer)"];
  context.ui.select = async (_title, choices) => {
    assert.notEqual(choices[0], choices.at(-1));
    return choices[0];
  };
  const result = await consultUser({ question, options }, context);
  assert.deepEqual(result, { status: "answered", answer: "Other (type an answer)", source: "option" });
});

test("an unexpected selection supplies no decision", async () => {
  const context = { hasUI: true, ui: {} };
  context.ui.select = async () => "not offered";
  const result = await consultUser(params, context);
  assert.deepEqual(result, cancelled);
});
