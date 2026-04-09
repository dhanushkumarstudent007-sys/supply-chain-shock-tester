import { GoogleGenAI, Type } from "@google/genai";
import { ShockScenario, SimulationResult, SectorImpact, PreventionMeasure, NetworkGraphData } from "../types";
import { GLOBAL_GDP } from "../constants";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function generateNationalGraph(country: string): Promise<NetworkGraphData> {
  const prompt = `
    Generate a realistic national supply chain graph for ${country}.
    Include key industries (Steel, Energy, Tech, Manufacturing, Agriculture), manufacturers, and logistics hubs (Ports, Rail, Airports).
    Each node should have:
    - id: unique string
    - label: descriptive name
    - type: Source, Processor, Hub, or Consumer
    - sector: One of the predefined sectors (Manufacturing, Transportation, Energy, Technology, Agriculture, Steel, Logistics)
    - gdpContribution: Estimated annual contribution in Billion USD
    - state: Always 'Operational' initially
    
    Each link should have:
    - source: id of source node
    - target: id of target node
    - capacity: relative capacity (1-100)
    - flowRate: current flow (1-100)
    
    Return the data in JSON format with 'nodes' and 'links' arrays.
    Ensure the graph is interconnected and realistic for a national economy.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            nodes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  label: { type: Type.STRING },
                  type: { type: Type.STRING, enum: ['Source', 'Processor', 'Hub', 'Consumer'] },
                  sector: { type: Type.STRING },
                  gdpContribution: { type: Type.NUMBER },
                  state: { type: Type.STRING }
                },
                required: ["id", "label", "type", "sector", "gdpContribution", "state"]
              }
            },
            links: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  source: { type: Type.STRING },
                  target: { type: Type.STRING },
                  capacity: { type: Type.NUMBER },
                  flowRate: { type: Type.NUMBER }
                },
                required: ["source", "target", "capacity", "flowRate"]
              }
            }
          },
          required: ["nodes", "links"]
        }
      }
    });

    return JSON.parse(response.text || '{"nodes":[], "links":[]}');
  } catch (error) {
    console.error("Error generating graph with Gemini:", error);
    return { nodes: [], links: [] };
  }
}

export async function analyzeShock(scenario: ShockScenario): Promise<SimulationResult> {
  const prompt = `
    Analyze the following economic shock scenario:
    Scenario: ${scenario.name}
    Description: ${scenario.description}
    Primary Sector: ${scenario.sector}
    Intensity: ${scenario.intensity} (0-1)

    Provide a detailed analysis in JSON format including:
    1. totalGdpLoss: Estimated global GDP loss in Billion USD (based on a global GDP of ${GLOBAL_GDP} Billion).
    2. sectorImpacts: An array of impacts (0-100) for Manufacturing, Transportation, Energy, Technology, and Agriculture, with estimated recoveryTime.
    3. preventionMeasures: 3 actionable prevention measures with title, description, cost (Low/Medium/High), and effectiveness (0-1).
    4. aiInsights: A 2-3 sentence summary of the long-term strategic implications.
    5. propagationData: An array of 10 objects representing time steps (day 0, 10, 20...90) with impactLevel (0-100) and affectedSectors (array of Sector names).
    6. resilienceScore: A single score (0-100) representing the current national resilience against this specific shock.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            totalGdpLoss: { type: Type.NUMBER },
            sectorImpacts: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  sector: { type: Type.STRING },
                  impact: { type: Type.NUMBER },
                  recoveryTime: { type: Type.STRING }
                },
                required: ["sector", "impact", "recoveryTime"]
              }
            },
            preventionMeasures: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  cost: { type: Type.STRING },
                  effectiveness: { type: Type.NUMBER }
                },
                required: ["title", "description", "cost", "effectiveness"]
              }
            },
            aiInsights: { type: Type.STRING },
            propagationData: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  day: { type: Type.NUMBER },
                  impactLevel: { type: Type.NUMBER },
                  affectedSectors: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ["day", "impactLevel", "affectedSectors"]
              }
            },
            resilienceScore: { type: Type.NUMBER }
          },
          required: ["totalGdpLoss", "sectorImpacts", "preventionMeasures", "aiInsights", "propagationData", "resilienceScore"]
        }
      }
    });

    const result = JSON.parse(response.text || "{}");
    return {
      scenario,
      ...result
    };
  } catch (error) {
    console.error("Error analyzing shock with Gemini:", error);
    // Fallback mock data if AI fails
    return {
      scenario,
      totalGdpLoss: GLOBAL_GDP * scenario.gdpImpact,
      sectorImpacts: [
        { sector: 'Manufacturing', impact: 70, recoveryTime: '6 months' },
        { sector: 'Transportation', impact: 90, recoveryTime: '3 months' },
        { sector: 'Energy', impact: 40, recoveryTime: '2 months' },
        { sector: 'Technology', impact: 60, recoveryTime: '8 months' },
        { sector: 'Agriculture', impact: 30, recoveryTime: '4 months' },
      ],
      preventionMeasures: [
        { title: 'Diversify Supply Routes', description: 'Establish alternative shipping lanes and logistics hubs.', cost: 'High', effectiveness: 0.8 },
        { title: 'Strategic Stockpiling', description: 'Maintain emergency reserves of critical components.', cost: 'Medium', effectiveness: 0.7 },
        { title: 'Digital Twin Monitoring', description: 'Use AI to predict and simulate disruptions in real-time.', cost: 'Low', effectiveness: 0.6 },
      ],
      aiInsights: "This shock highlights the fragility of just-in-time global supply chains. Long-term resilience requires a shift towards regionalization and enhanced digital visibility across all tiers of suppliers.",
      propagationData: Array.from({ length: 10 }, (_, i) => ({
        day: i * 10,
        impactLevel: Math.min(100, Math.sin(i / 3) * 50 + 50),
        affectedSectors: ['Manufacturing', 'Transportation'],
        nodeStates: {},
        totalGdpLoss: 100 * i
      })),
      resilienceScore: 45,
      chokepoints: []
    };
  }
}
