import { ShockScenario, Sector, NetworkNode, NetworkLink } from './types';

export const SCENARIOS: ShockScenario[] = [
  {
    id: 'suez-block',
    name: 'Suez Canal Blockage',
    description: 'A major container ship runs aground, blocking one of the world\'s most critical trade routes.',
    sector: 'Transportation',
    intensity: 0.8,
    gdpImpact: 0.15,
    supplyChainDisruption: 0.9,
  },
  {
    id: 'semi-shortage',
    name: 'Semiconductor Shortage',
    description: 'A sudden drop in chip production due to geopolitical tensions or natural disasters.',
    sector: 'Technology',
    intensity: 0.7,
    gdpImpact: 0.25,
    supplyChainDisruption: 0.75,
  },
  {
    id: 'port-cyberattack',
    name: 'Cyber Attack on Major Port',
    description: 'Ransomware attack paralyzes automated loading systems at a top-tier global shipping hub.',
    sector: 'Transportation',
    intensity: 0.6,
    gdpImpact: 0.08,
    supplyChainDisruption: 0.65,
  },
  {
    id: 'energy-price-spike',
    name: 'Global Energy Price Spike',
    description: 'Sudden 50% increase in oil and gas prices due to regional conflict.',
    sector: 'Energy',
    intensity: 0.9,
    gdpImpact: 0.4,
    supplyChainDisruption: 0.5,
  },
  {
    id: 'factory-fire',
    name: 'Key Component Factory Fire',
    description: 'A fire destroys a facility responsible for 40% of global specialized sensors.',
    sector: 'Manufacturing',
    intensity: 0.5,
    gdpImpact: 0.05,
    supplyChainDisruption: 0.4,
  }
];

export const GLOBAL_GDP = 105000; // Approx 105 Trillion USD

export const SECTOR_NETWORKS: Record<Sector, { nodes: NetworkNode[], links: NetworkLink[] }> = {
  'Manufacturing': {
    nodes: [
      { id: 'm1', label: 'Mining Ops', type: 'Source', sector: 'Manufacturing', gdpContribution: 15, state: 'Operational' },
      { id: 'm2', label: 'Refinery', type: 'Processor', sector: 'Manufacturing', gdpContribution: 25, state: 'Operational' },
      { id: 'm3', label: 'Parts Factory', type: 'Processor', sector: 'Manufacturing', gdpContribution: 30, state: 'Operational' },
      { id: 'm4', label: 'Assembly Plant', type: 'Processor', sector: 'Manufacturing', gdpContribution: 40, state: 'Operational' },
      { id: 'm5', label: 'Global DC', type: 'Hub', sector: 'Manufacturing', gdpContribution: 20, state: 'Operational' },
      { id: 'm6', label: 'Retailers', type: 'Consumer', sector: 'Manufacturing', gdpContribution: 10, state: 'Operational' },
    ],
    links: [
      { source: 'm1', target: 'm2', capacity: 100, flowRate: 100 },
      { source: 'm2', target: 'm3', capacity: 80, flowRate: 80 },
      { source: 'm3', target: 'm4', capacity: 70, flowRate: 70 },
      { source: 'm4', target: 'm5', capacity: 90, flowRate: 90 },
      { source: 'm5', target: 'm6', capacity: 100, flowRate: 100 },
    ]
  },
  'Transportation': {
    nodes: [
      { id: 't1', label: 'Major Port A', type: 'Hub', sector: 'Transportation', gdpContribution: 50, state: 'Operational' },
      { id: 't2', label: 'Major Port B', type: 'Hub', sector: 'Transportation', gdpContribution: 50, state: 'Operational' },
      { id: 't3', label: 'Shipping Lane', type: 'Hub', sector: 'Transportation', gdpContribution: 40, state: 'Operational' },
      { id: 't4', label: 'Rail Terminal', type: 'Hub', sector: 'Transportation', gdpContribution: 30, state: 'Operational' },
      { id: 't5', label: 'Trucking Fleet', type: 'Hub', sector: 'Transportation', gdpContribution: 20, state: 'Operational' },
      { id: 't6', label: 'End Consumer', type: 'Consumer', sector: 'Transportation', gdpContribution: 10, state: 'Operational' },
    ],
    links: [
      { source: 't1', target: 't3', capacity: 100, flowRate: 100 },
      { source: 't2', target: 't3', capacity: 100, flowRate: 100 },
      { source: 't3', target: 't4', capacity: 60, flowRate: 60 },
      { source: 't4', target: 't5', capacity: 80, flowRate: 80 },
      { source: 't5', target: 't6', capacity: 100, flowRate: 100 },
    ]
  },
  'Energy': {
    nodes: [
      { id: 'e1', label: 'Oil Field', type: 'Source', sector: 'Energy', gdpContribution: 60, state: 'Operational' },
      { id: 'e2', label: 'Gas Well', type: 'Source', sector: 'Energy', gdpContribution: 40, state: 'Operational' },
      { id: 'e3', label: 'Refinery', type: 'Processor', sector: 'Energy', gdpContribution: 30, state: 'Operational' },
      { id: 'e4', label: 'Power Plant', type: 'Processor', sector: 'Energy', gdpContribution: 50, state: 'Operational' },
      { id: 'e5', label: 'National Grid', type: 'Hub', sector: 'Energy', gdpContribution: 40, state: 'Operational' },
      { id: 'e6', label: 'Industrial Zone', type: 'Consumer', sector: 'Energy', gdpContribution: 20, state: 'Operational' },
    ],
    links: [
      { source: 'e1', target: 'e3', capacity: 100, flowRate: 100 },
      { source: 'e2', target: 'e4', capacity: 100, flowRate: 100 },
      { source: 'e3', target: 'e5', capacity: 80, flowRate: 80 },
      { source: 'e4', target: 'e5', capacity: 90, flowRate: 90 },
      { source: 'e5', target: 'e6', capacity: 100, flowRate: 100 },
    ]
  },
  'Technology': {
    nodes: [
      { id: 'x1', label: 'Silicon Mine', type: 'Source', sector: 'Technology', gdpContribution: 30, state: 'Operational' },
      { id: 'x2', label: 'Wafer Fab', type: 'Processor', sector: 'Technology', gdpContribution: 50, state: 'Operational' },
      { id: 'x3', label: 'Chip Design', type: 'Processor', sector: 'Technology', gdpContribution: 40, state: 'Operational' },
      { id: 'x4', label: 'Assembly', type: 'Processor', sector: 'Technology', gdpContribution: 60, state: 'Operational' },
      { id: 'x5', label: 'Cloud Infra', type: 'Hub', sector: 'Technology', gdpContribution: 50, state: 'Operational' },
      { id: 'x6', label: 'Consumer Tech', type: 'Consumer', sector: 'Technology', gdpContribution: 20, state: 'Operational' },
    ],
    links: [
      { source: 'x1', target: 'x2', capacity: 100, flowRate: 100 },
      { source: 'x2', target: 'x4', capacity: 50, flowRate: 50 },
      { source: 'x3', target: 'x4', capacity: 100, flowRate: 100 },
      { source: 'x4', target: 'x5', capacity: 80, flowRate: 80 },
      { source: 'x5', target: 'x6', capacity: 100, flowRate: 100 },
    ]
  },
  'Agriculture': {
    nodes: [
      { id: 'a1', label: 'Farm Lands', type: 'Source', sector: 'Agriculture', gdpContribution: 40, state: 'Operational' },
      { id: 'a2', label: 'Processing', type: 'Processor', sector: 'Agriculture', gdpContribution: 30, state: 'Operational' },
      { id: 'a3', label: 'Cold Storage', type: 'Hub', sector: 'Agriculture', gdpContribution: 20, state: 'Operational' },
      { id: 'a4', label: 'Wholesale', type: 'Hub', sector: 'Agriculture', gdpContribution: 15, state: 'Operational' },
      { id: 'a5', label: 'Supermarkets', type: 'Consumer', sector: 'Agriculture', gdpContribution: 10, state: 'Operational' },
    ],
    links: [
      { source: 'a1', target: 'a2', capacity: 100, flowRate: 100 },
      { source: 'a2', target: 'a3', capacity: 80, flowRate: 80 },
      { source: 'a3', target: 'a4', capacity: 90, flowRate: 90 },
      { source: 'a4', target: 'a5', capacity: 100, flowRate: 100 },
    ]
  },
  'Steel': {
    nodes: [
      { id: 's1', label: 'Iron Ore Mine', type: 'Source', sector: 'Steel', gdpContribution: 20, state: 'Operational' },
      { id: 's2', label: 'Steel Mill', type: 'Processor', sector: 'Steel', gdpContribution: 40, state: 'Operational' },
      { id: 's3', label: 'Heavy Industry', type: 'Consumer', sector: 'Steel', gdpContribution: 30, state: 'Operational' },
    ],
    links: [
      { source: 's1', target: 's2', capacity: 80, flowRate: 80 },
      { source: 's2', target: 's3', capacity: 90, flowRate: 90 },
    ]
  },
  'Logistics': {
    nodes: [
      { id: 'l1', label: 'Global Cargo Hub', type: 'Hub', sector: 'Logistics', gdpContribution: 45, state: 'Operational' },
      { id: 'l2', label: 'Regional Warehouse', type: 'Hub', sector: 'Logistics', gdpContribution: 35, state: 'Operational' },
      { id: 'l3', label: 'Local Depot', type: 'Hub', sector: 'Logistics', gdpContribution: 25, state: 'Operational' },
    ],
    links: [
      { source: 'l1', target: 'l2', capacity: 85, flowRate: 85 },
      { source: 'l2', target: 'l3', capacity: 95, flowRate: 95 },
    ]
  }
};
