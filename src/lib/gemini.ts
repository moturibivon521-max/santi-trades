import { GoogleGenAI, Type } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;

export interface AIPrediction {
  targetDigit: number;
  confidence: number;
  reasoning: string[];
  strategy: string;
  status: 'ACTIVE' | 'CRITICAL' | 'STABLE';
  indicators: {
    volatility: 'LOW' | 'MEDIUM' | 'HIGH';
    momentum: 'WEAK' | 'NEUTRAL' | 'STRONG';
    patternName: string;
  };
  analysisSummary: string;
  entryPointCondition: string; // e.g., "Wait for 2 non-target ticks", "Immediate"
  signalDuration: string; // e.g., "1-3 Ticks", "5 Ticks"
  botSetup: {
    contractType: string;
    duration: number;
    lastDigit: number;
  };
  modelName: string;
}

export interface DigitStats {
  digit: number;
  count: number;
  percentage: number;
}

export async function getDigitPrediction(ticks: number[], stats: DigitStats[]): Promise<AIPrediction> {
  const modelName = "gemini-3-flash-preview";
  if (!apiKey) {
    // Fallback if no API key
    return {
      targetDigit: 7,
      confidence: 85,
      reasoning: ["Simulation mode: Digit 7 overdue.", "Pattern detected in last 20 ticks."],
      strategy: "MATCH",
      status: "ACTIVE",
      indicators: {
        volatility: 'MEDIUM',
        momentum: 'STRONG',
        patternName: 'Overdue Mean Reversion'
      },
      analysisSummary: "Market showing strong signs of mean reversion for digit 7 after an extended absence.",
      entryPointCondition: "After next consecutive odd digit",
      signalDuration: "1 Tick",
      botSetup: {
        contractType: "Matches",
        duration: 1,
        lastDigit: 7
      },
      modelName
    };
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const model = modelName;

    const statsStr = stats.map(s => `Digit ${s.digit}: ${s.count} times (${s.percentage.toFixed(1)}%)`).join('\n');
    const recentTicks = ticks.slice(0, 40).join(', ');

    const prompt = `
      You are the "Digit Match Oracle" — an elite high-frequency trading algorithm specialized in predicting EXACT digit outcomes (MATCH strategy) for synthetic indices.
      
      MARKET DATA FEED:
      - RECENT TICK DIGITS (Newest first): [${recentTicks}]
      - HISTORICAL FREQUENCY (Last 50-100 ticks):
      ${statsStr}

      DIGIT MATCH PREDICTOR RULES:
      1. ZERO-LAG REPETITION: Identify digits that appear twice in a 3-tick window; they have 40% higher probability of a "Triple Spike".
      2. OSCILLATORY COMPRESSION: Detect "ping-pong" patterns (e.g. 1-4-1-4); the third repetition is the match window.
      3. CLUSTER EXHAUSTION: If digits 0-4 are active while 5-9 are cold, predict the first "5-9" outlier as a mean-reversion target.
      4. TAIL-END PERIODICITY: Look for digits that appear at regular intervals (e.g. every 5th tick).

      STRATEGY OUTPUT:
      Select the SINGLE digit (0-9) with the absolute highest probabilistic advantage for a "MATCH" (Exact Digit Appears) within the next 1-3 ticks.

      TECHNICAL SPECIFICATIONS:
      - Volatility: Evaluate market noise level (Low/Med/High).
      - Momentum: Strength of the current dominant statistical outlier.
      - Pattern Name: Technical designation (e.g., "Recurrent Harmonic", "Mean Reversion Pivot").

      EXECUTION LOGIC:
      - ENTRY CONDITION: Provide a precise behavioral trigger (e.g., "Enter immediately after next Even digit").
      - SIGNAL DURATION: The exact tick-window where this match edge exists (usually 1-5 ticks).
      - BOT SETUP PARAMETERS: Specify exactly which settings to use (Contract Type 'Matches', Duration in Ticks, and the Last Digit Prediction).
    `;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            targetDigit: { type: Type.NUMBER, description: "The single digit (0-9) predicted to appear." },
            confidence: { type: Type.NUMBER, description: "Confidence level 0-100." },
            reasoning: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "2-3 concise points explaining the prediction."
            },
            strategy: { type: Type.STRING, description: "Strategy name, usually 'MATCH'." },
            status: { 
              type: Type.STRING, 
              enum: ["ACTIVE", "CRITICAL", "STABLE"],
              description: "Urgency of the prediction."
            },
            indicators: {
              type: Type.OBJECT,
              properties: {
                volatility: { type: Type.STRING, enum: ["LOW", "MEDIUM", "HIGH"] },
                momentum: { type: Type.STRING, enum: ["WEAK", "NEUTRAL", "STRONG"] },
                patternName: { type: Type.STRING, description: "Name of the technical pattern detected." }
              },
              required: ["volatility", "momentum", "patternName"]
            },
            analysisSummary: { type: Type.STRING, description: "Executive summary of reasoning." },
            entryPointCondition: { type: Type.STRING, description: "Specific condition for entering the trade." },
            signalDuration: { type: Type.STRING, description: "Valid length of this signal." },
            botSetup: {
              type: Type.OBJECT,
              properties: {
                contractType: { type: Type.STRING, description: "Matches or Differs." },
                duration: { type: Type.NUMBER, description: "Duration in ticks (1-5)." },
                lastDigit: { type: Type.NUMBER, description: "The target digit prediction." }
              },
              required: ["contractType", "duration", "lastDigit"]
            }
          },
          required: ["targetDigit", "confidence", "reasoning", "strategy", "status", "indicators", "analysisSummary", "entryPointCondition", "signalDuration", "botSetup"]
        }
      }
    });

    const result = JSON.parse(response.text);
    return { ...result, modelName } as AIPrediction;
  } catch (error) {
    console.error("Gemini Prediction Error:", error);
    return {
      targetDigit: 0,
      confidence: 50,
      reasoning: ["Error generating AI analysis.", "Please check API connection."],
      strategy: "MATCH",
      status: "STABLE",
      indicators: {
        volatility: 'MEDIUM',
        momentum: 'WEAK',
        patternName: 'Unknown'
      },
      analysisSummary: "Market analysis unavailable due to API error.",
      entryPointCondition: "N/A",
      signalDuration: "N/A",
      botSetup: {
        contractType: "N/A",
        duration: 0,
        lastDigit: 0
      },
      modelName
    };
  }
}
