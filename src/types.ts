
export type Sector = 'Manufacturing' | 'Transportation' | 'Energy' | 'Technology' | 'Agriculture' | 'Steel' | 'Logistics';

export type NodeState = 'Operational' | 'Affected' | 'Critical' | 'Offline';

export interface NetworkNode {
  id: string;
  label: string;
  type: 'Source' | 'Processor' | 'Hub' | 'Consumer';
  sector: Sector;
  gdpContribution: number; // in Billion USD
  state: NodeState;
  centralityScore?: number;
}

export interface NetworkLink {
  source: string;
  target: string;
  capacity: number;
  flowRate: number;
}

export interface NetworkGraphData {
  nodes: NetworkNode[];
  links: NetworkLink[];
}

export interface ShockScenario {
  id: string;
  name: string;
  description: string;
  sector: Sector;
  intensity: number; // 0 to 1
  gdpImpact: number; // Percentage loss
  supplyChainDisruption: number; // 0 to 1
  targetNodeId?: string;
}

export interface SectorImpact {
  sector: Sector;
  impact: number; // 0 to 100
  recoveryTime: string;
}

export interface PreventionMeasure {
  title: string;
  description: string;
  cost: 'Low' | 'Medium' | 'High';
  effectiveness: number; // 0 to 1
}

export interface PropagationStep {
  day: number;
  impactLevel: number; // 0 to 100
  affectedSectors: Sector[];
  nodeStates: Record<string, NodeState>;
  totalGdpLoss: number;
}

export interface SimulationResult {
  scenario: ShockScenario;
  totalGdpLoss: number; // in Billion USD
  sectorImpacts: SectorImpact[];
  preventionMeasures: PreventionMeasure[];
  aiInsights: string;
  propagationData: PropagationStep[];
  resilienceScore: number; // 0 to 100
  chokepoints: string[];
}
