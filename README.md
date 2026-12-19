# ask_user

This Pi extension lets the agent ask a person for help when it needs a choice. The agent gets the answer and can continue the task.

## What you need

Pi with an interactive UI and a model that supports tool calls. You also need Node.js to run the tests.

Keep `ask-user.ts` and `consult-user.mjs` in the same folder.

## How to run

From this folder, run:

```sh
pi -e ./ask-user.ts
```

Give Pi a task where it has to ask a question first. For example: "Write a two-sentence release note for a new export feature. Ask if the audience is developers or end users before writing it."

The tool takes a question and optional choices. You can pick a choice or choose Other and type an answer. With no choices, it asks for text. Escape or a blank answer cancels the question.

## Results

The tool returns JSON as text and in `details`.

`answered` includes the answer and its source (`option` or `custom`).

`cancelled` has no answer. This happens if the user cancels, gives a blank answer, or an unexpected choice is returned.

`unavailable` has no answer when there is no interactive UI.

A cancelled or unavailable result does not make a decision for the user. Custom text is trimmed. A choice matching the Other label still works.

## Tests

Run the tests with:

```sh
node --test consult-user.test.mjs
```

The tests cover choices, custom text, cancellation, blank answers, unavailable UI, matching labels, and unexpected choices.

## Demo

`demo.mov` is 65 seconds long. It shows a choice, a custom answer, cancellation, the agent continuing, and the tests passing.
