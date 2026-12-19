export async function consultUser({ question, options = [] }, ctx) {
  if (!ctx.hasUI) {
    return { status: "unavailable", answer: null };
  }
  
  const choices = options.filter((option) => typeof option === "string" && option.trim().length > 0);
  let answer;
  let source = "custom";
  
  if (choices.length > 0) {
    let other = "Other (type an answer)";
    // Keep the Other label different from the given choices.
    while (choices.includes(other)) {
      other += ".";
    }
    
    const selected = await ctx.ui.select(question, [...choices, other]);
    if (selected === undefined || selected === "") {
      return { status: "cancelled", answer: null };
    }
    
    if (selected === other) {
      answer = await ctx.ui.input(question, "Type your answer");
    } else {
      if (!choices.includes(selected)) {
        return { status: "cancelled", answer: null };
      }
      
      answer = selected;
      source = "option";
    }
  } else {
    answer = await ctx.ui.input(question, "Type your answer");
  }
  
  if (typeof answer !== "string" || answer.trim() === "") {
    return { status: "cancelled", answer: null };
  }
  
  return { status: "answered", answer: source === "custom" ? answer.trim() : answer, source };
}
