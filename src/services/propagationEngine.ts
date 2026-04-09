import { NetworkGraphData, NodeState, PropagationStep, ShockScenario, Sector } from '../types';

export function simulatePropagation(
  graph: NetworkGraphData,
  scenario: ShockScenario,
  steps: number = 10
): PropagationStep[] {
  const propagationData: PropagationStep[] = [];
  let currentStates: Record<string, NodeState> = {};
  
  // Initialize all nodes as Operational
  graph.nodes.forEach(node => {
    currentStates[node.id] = 'Operational';
  });

  // Day 0: Initial Shock
  if (scenario.targetNodeId && currentStates[scenario.targetNodeId]) {
    currentStates[scenario.targetNodeId] = 'Offline';
  } else {
    // If no target node, affect nodes in the primary sector based on intensity
    graph.nodes.filter(n => n.sector === scenario.sector).forEach(node => {
      if (Math.random() < scenario.intensity) {
        currentStates[node.id] = 'Critical';
      }
    });
  }

  for (let i = 0; i < steps; i++) {
    const day = i * 10;
    const nextStates = { ...currentStates };
    let totalGdpLoss = 0;
    const affectedSectors = new Set<Sector>();

    graph.nodes.forEach(node => {
      const currentState = currentStates[node.id];
      
      // Calculate GDP Loss based on state
      if (currentState === 'Offline') totalGdpLoss += node.gdpContribution;
      else if (currentState === 'Critical') totalGdpLoss += node.gdpContribution * 0.7;
      else if (currentState === 'Affected') totalGdpLoss += node.gdpContribution * 0.3;

      if (currentState !== 'Operational') {
        affectedSectors.add(node.sector);
      }

      // Propagation logic: Nodes are affected by their neighbors
      if (currentState === 'Operational') {
        const incomingLinks = graph.links.filter(l => l.target === node.id);
        const upstreamDisruption = incomingLinks.reduce((acc, link) => {
          const sourceState = currentStates[link.source];
          if (sourceState === 'Offline') return acc + 0.5;
          if (sourceState === 'Critical') return acc + 0.3;
          if (sourceState === 'Affected') return acc + 0.1;
          return acc;
        }, 0);

        if (upstreamDisruption > 0.8) nextStates[node.id] = 'Critical';
        else if (upstreamDisruption > 0.4) nextStates[node.id] = 'Affected';
      } else if (currentState === 'Affected') {
        // Potential escalation
        if (Math.random() < 0.2) nextStates[node.id] = 'Critical';
      }
    });

    propagationData.push({
      day,
      impactLevel: Math.min(100, (totalGdpLoss / graph.nodes.reduce((acc, n) => acc + n.gdpContribution, 0)) * 1000), // Scaled for visibility
      affectedSectors: Array.from(affectedSectors),
      nodeStates: { ...nextStates },
      totalGdpLoss
    });

    currentStates = nextStates;
  }

  return propagationData;
}

export function identifyChokepoints(graph: NetworkGraphData): string[] {
  // Simple centrality: count incoming and outgoing links
  const scores: Record<string, number> = {};
  graph.nodes.forEach(node => {
    const connections = graph.links.filter(l => l.source === node.id || l.target === node.id).length;
    scores[node.id] = connections * node.gdpContribution;
  });

  return Object.entries(scores)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3)
    .map(([id]) => id);
}
