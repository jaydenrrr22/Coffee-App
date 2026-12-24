import {
  FALLBACK,
  getBotReply,
  isChatHidden,
  normalize,
  SUGGESTIONS,
} from "../chatbot";

describe("isChatHidden", () => {
  it("hides the chat on the first screen and login", () => {
    expect(isChatHidden("/")).toBe(true);
    expect(isChatHidden("/login")).toBe(true);
    expect(isChatHidden("/login/")).toBe(true);
    expect(isChatHidden("")).toBe(true);
    expect(isChatHidden(undefined)).toBe(true);
  });

  it("shows the chat everywhere else", () => {
    expect(isChatHidden("/home")).toBe(false);
    expect(isChatHidden("/categories")).toBe(false);
    expect(isChatHidden("/shop/abc")).toBe(false);
  });
});

describe("normalize", () => {
  it("lowercases, strips punctuation, and singularizes simple plurals", () => {
    expect(normalize("  Medium-Dark ROASTS?! ")).toBe("medium dark roast");
    expect(normalize("Pour-over")).toBe("pour over");
  });

  it("keeps words ending in ss and short words intact", () => {
    expect(normalize("espresso glass is")).toBe("espresso glass is");
  });

  it("handles empty or missing input", () => {
    expect(normalize("")).toBe("");
    expect(normalize(null)).toBe("");
    expect(normalize(undefined)).toBe("");
  });
});

describe("getBotReply", () => {
  it("returns null for blank input", () => {
    expect(getBotReply("   ")).toBeNull();
    expect(getBotReply("")).toBeNull();
  });

  it("greets the user", () => {
    expect(getBotReply("Hello!").text).toMatch(/Hi!/);
  });

  it("explains how to find shops and links to the search screen", () => {
    const reply = getBotReply("How do I find coffee shops near me?");
    expect(reply.text).toMatch(/ZIP/);
    expect(reply.action.href).toBe("/categories");
  });

  it("explains ranking weights honestly", () => {
    const reply = getBotReply("How does ranking work?");
    expect(reply.text).toMatch(/2 points/);
    expect(reply.text).toMatch(/1 point/);
    expect(reply.text).toMatch(/Origin and brew method/);
  });

  it("explains the green and yellow tags", () => {
    expect(getBotReply("what does the green tag mean").text).toMatch(/Green/);
  });

  it("explains guest limits", () => {
    expect(getBotReply("Can I use it as a guest?").text).toMatch(
      /need an account to write reviews/
    );
  });

  it("explains how to write a review", () => {
    expect(getBotReply("how do I write a review").text).toMatch(/logged in/);
  });

  it("explains account management", () => {
    const reply = getBotReply("how do I change my password");
    expect(reply.action.href).toBe("/manageAccount");
  });

  it("routes each roast question to the matching roast guide", () => {
    expect(getBotReply("what is a light roast?").action.href).toBe(
      "/roasts/light"
    );
    expect(getBotReply("tell me about medium roast").action.href).toBe(
      "/roasts/medium"
    );
    expect(getBotReply("what is a dark roast").action.href).toBe(
      "/roasts/dark"
    );
  });

  it("prefers medium dark over medium and dark", () => {
    expect(getBotReply("what is medium dark roast?").action.href).toBe(
      "/roasts/medium-dark"
    );
    expect(getBotReply("medium-dark").action.href).toBe("/roasts/medium-dark");
  });

  it("answers brewing and caffeine questions", () => {
    expect(getBotReply("best way to brew espresso").text).toMatch(/Brewing/);
    expect(getBotReply("does dark roast have more caffeine").text).toMatch(
      /caffeine/i
    );
  });

  it("is upfront that it is not a live AI", () => {
    expect(getBotReply("is this ai?").text).toMatch(/not a live AI/);
  });

  it("falls back with guidance for unknown questions", () => {
    const reply = getBotReply("what is the capital of france");
    expect(reply).toBe(FALLBACK);
    expect(reply.text).toMatch(/not sure/);
  });

  it("every suggested question gets a real answer, not the fallback", () => {
    for (const suggestion of SUGGESTIONS) {
      expect(getBotReply(suggestion)).not.toBe(FALLBACK);
    }
  });
});
