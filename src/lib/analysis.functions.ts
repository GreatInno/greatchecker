import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import type { AnalysisResult } from "./analysis-types";

const Input = z.object({ text: z.string().min(40, "Add at least 40 characters to analyse.") });

export const analyzeDocument = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => Input.parse(input))
  .handler(async ({ data }): Promise<AnalysisResult> => {
    const { analyzeWithAi, heuristicAnalysis } = await import("./analysis.server");
    try {
      return await analyzeWithAi(data.text);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      if (message.includes("[429]") || message.includes("[402]") || message.includes("[403]")) {
        throw new Error(message);
      }
      console.error(message);
      return heuristicAnalysis(data.text);
    }
  });