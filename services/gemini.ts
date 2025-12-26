
import { GoogleGenAI, Type } from "@google/genai";
import { Grid, AIAdvice, Direction } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const getAIHint = async (grid: Grid, score: number): Promise<AIAdvice> => {
  try {
    const boardState = grid.map(row => 
      row.map(tile => tile ? tile.value : 0)
    );

    const prompt = `You are a 2048 game expert. Analyze the following 4x4 grid and suggest the best next move (UP, DOWN, LEFT, or RIGHT). 
    Current Score: ${score}
    Grid: ${JSON.stringify(boardState)}
    
    Rules for 2048 strategy:
    1. Keep the largest tile in a corner.
    2. Keep tiles in decreasing order along the edges.
    3. Minimize empty spaces.
    4. Avoid moving UP if your main strategy is building in the bottom corner (unless necessary).
    
    Return the advice in JSON format.`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            suggestion: {
              type: Type.STRING,
              description: "The suggested direction (UP, DOWN, LEFT, RIGHT)",
            },
            reasoning: {
              type: Type.STRING,
              description: "Brief reasoning for the suggestion",
            },
          },
          required: ["suggestion", "reasoning"],
        },
      },
    });

    const result = JSON.parse(response.text);
    return {
      suggestion: result.suggestion as Direction,
      reasoning: result.reasoning,
    };
  } catch (error) {
    console.error("Gemini AI Hint Error:", error);
    return {
      suggestion: null,
      reasoning: "AI is thinking too hard... or maybe you should just move Left?",
    };
  }
};
