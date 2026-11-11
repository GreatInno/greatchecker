import { describe, expect, test } from "bun:test";

import { heuristicAnalysis, keepExactDocumentSentences } from "./analysis.server";

describe("local demo analysis", () => {
  test("only keeps AI candidate sentences that appear in the submitted document", () => {
    const text = "The study explores how rainfall affects local crops. A second sentence describes the results.";
    expect(
      keepExactDocumentSentences(text, [
        "The study explores how rainfall affects local crops.",
        "The study proves rainfall increases every crop yield.",
        "rainfall affects local crops.",
      ]),
    ).toEqual(["The study explores how rainfall affects local crops."]);
  });

  test("finds an exact repeated sentence even when it is short", () => {
    const result = heuristicAnalysis("One short line. One short line.");
    expect(result.plagiarismMatches).toHaveLength(1);
    expect(result.plagiarismMatches[0]?.sentence).toBe("One short line.");
    expect(result.plagiarismMatches[0]?.similarity).toBe(100);
    expect(result.plagiarismMatches[0]?.url).toBe("");
  });

  test("labels common-phrase references as unverified, not as source matches", () => {
    const result = heuristicAnalysis("Lorem ipsum dolor sit amet, consectetur adipiscing elit.");
    expect(result.plagiarismMatches).toHaveLength(1);
    expect(result.plagiarismMatches[0]?.source).toContain("Common phrase reference (not a verified match)");
    expect(result.summary).toContain("not verified plagiarism matches");
  });
});