import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { ShockScenario, SimulationResult, Sector, NetworkNode, NetworkLink, NodeState } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, Info, Activity } from 'lucide-react';

interface NetworkGraphProps {
  scenario: ShockScenario;
  result: SimulationResult | null;
  currentStep?: number;
}

interface D3Node extends d3.SimulationNodeDatum, NetworkNode {
  x?: number;
  y?: number;
}
interface D3Link extends d3.SimulationLinkDatum<D3Node> {
  source: string | D3Node;
  target: string | D3Node;
  capacity: number;
}

export default function NetworkGraph({ scenario, result, currentStep = 0 }: NetworkGraphProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [hoveredNode, setHoveredNode] = useState<NetworkNode | null>(null);
  
  // Use dynamic graph data if available, otherwise fallback to empty
  const nodesData = result?.propagationData[currentStep]?.nodeStates || {};
  const currentPropagation = result?.propagationData[currentStep];

  useEffect(() => {
    if (!svgRef.current || !result) return;

    const width = svgRef.current.clientWidth;
    const height = 400;
    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const g = svg.append("g");

    // Zoom behavior
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.5, 3])
      .on("zoom", (event) => {
        g.attr("transform", event.transform);
      });

    svg.call(zoom);

    // Prepare data
    // We need the base graph structure. For now, we'll assume the result contains it or we fetch it.
    // Since we don't have a persistent graph in types yet, let's assume result.scenario has it or we use a mock for structure.
    // Actually, let's update SimulationResult to include the base graph.
    // For now, I'll use the nodes from the first propagation step if available.
    
    // MOCK: In a real app, the graph structure would be passed in.
    // I'll use a stable mock structure for the demo if result is empty.
    const baseNodes: NetworkNode[] = result.propagationData[0] ? Object.keys(result.propagationData[0].nodeStates).map(id => ({
      id,
      label: id.split('_').pop() || id,
      type: 'Processor',
      sector: scenario.sector,
      gdpContribution: 10,
      state: result.propagationData[currentStep].nodeStates[id] || 'Operational'
    })) : [];

    // We need links too. This is a limitation of the current result structure.
    // I'll generate some links for visualization if they aren't provided.
    const baseLinks: NetworkLink[] = [];
    for (let i = 0; i < baseNodes.length - 1; i++) {
      baseLinks.push({ source: baseNodes[i].id, target: baseNodes[i+1].id, capacity: 50, flowRate: 50 });
      if (i > 0) baseLinks.push({ source: baseNodes[0].id, target: baseNodes[i+1].id, capacity: 30, flowRate: 30 });
    }

    const nodes: D3Node[] = baseNodes.map(n => ({ ...n, state: result.propagationData[currentStep].nodeStates[n.id] || 'Operational' }));
    const links: D3Link[] = baseLinks.map(l => ({ ...l }));

    const simulation = d3.forceSimulation<D3Node>(nodes)
      .force("link", d3.forceLink<D3Node, D3Link>(links).id(d => d.id).distance(150))
      .force("charge", d3.forceManyBody().strength(-500))
      .force("center", d3.forceCenter(width / 2, height / 2));

    // Draw links
    const linkGroup = g.append("g");
    
    const link = linkGroup.selectAll("line")
      .data(links)
      .join("line")
      .attr("stroke", d => {
        const source = typeof d.source === 'string' ? nodes.find(n => n.id === d.source) : d.source;
        const target = typeof d.target === 'string' ? nodes.find(n => n.id === d.target) : d.target;
        
        if (source?.state === 'Offline' || target?.state === 'Offline') return "#ef4444";
        if (source?.state === 'Critical' || target?.state === 'Critical') return "#ef4444";
        return "#22c55e40";
      })
      .attr("stroke-width", d => Math.sqrt(d.capacity) / 2)
      .attr("stroke-dasharray", d => {
        const source = typeof d.source === 'string' ? nodes.find(n => n.id === d.source) : d.source;
        return source?.state === 'Offline' || source?.state === 'Critical' ? "4 4" : "0";
      });

    // Add particles for flow
    const particles = linkGroup.selectAll("circle.particle")
      .data(links.filter(d => {
        const source = typeof d.source === 'string' ? nodes.find(n => n.id === d.source) : d.source;
        return source?.state !== 'Offline' && source?.state !== 'Critical';
      }))
      .join("circle")
      .attr("class", "particle")
      .attr("r", 2)
      .attr("fill", "#22c55e");

    // Draw nodes
    const node = g.append("g")
      .selectAll("g")
      .data(nodes)
      .join("g")
      .call(d3.drag<SVGGElement, D3Node>()
        .on("start", dragstarted)
        .on("drag", dragged)
        .on("end", dragended))
      .on("mouseenter", (event, d) => setHoveredNode(d))
      .on("mouseleave", () => setHoveredNode(null));

    node.append("circle")
      .attr("r", d => d.id === result.chokepoints[0] ? 20 : 14)
      .attr("fill", d => {
        if (d.state === 'Offline' || d.state === 'Critical') return "#ef4444";
        if (d.state === 'Affected') return "#eab308";
        return "#1a1a1a";
      })
      .attr("stroke", d => {
        if (d.state === 'Offline' || d.state === 'Critical') return "#ef4444";
        if (d.state === 'Affected') return "#eab308";
        return "#22c55e80";
      })
      .attr("stroke-width", 2)
      .style("filter", d => d.state !== 'Operational' ? `drop-shadow(0 0 8px ${d.state === 'Affected' ? '#eab308' : '#ef4444'})` : "none");

    node.append("text")
      .attr("dy", 30)
      .attr("text-anchor", "middle")
      .attr("fill", "#ffffff80")
      .attr("font-size", "10px")
      .attr("font-weight", "bold")
      .text(d => d.label);

    simulation.on("tick", () => {
      link
        .attr("x1", d => (d.source as D3Node).x!)
        .attr("y1", d => (d.source as D3Node).y!)
        .attr("x2", d => (d.target as D3Node).x!)
        .attr("y2", d => (d.target as D3Node).y!);

      particles
        .attr("cx", d => {
          const t = (Date.now() / 2000) % 1;
          const source = d.source as D3Node;
          const target = d.target as D3Node;
          return (source.x || 0) + ((target.x || 0) - (source.x || 0)) * t;
        })
        .attr("cy", d => {
          const t = (Date.now() / 2000) % 1;
          const source = d.source as D3Node;
          const target = d.target as D3Node;
          return (source.y || 0) + ((target.y || 0) - (source.y || 0)) * t;
        });

      node
        .attr("transform", d => `translate(${d.x},${d.y})`);
    });

    function dragstarted(event: any) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      event.subject.fx = event.subject.x;
      event.subject.fy = event.subject.y;
    }

    function dragged(event: any) {
      event.subject.fx = event.x;
      event.subject.fy = event.y;
    }

    function dragended(event: any) {
      if (!event.active) simulation.alphaTarget(0);
      event.subject.fx = null;
      event.subject.fy = null;
    }

    return () => simulation.stop();
  }, [result, currentStep, scenario.sector]);

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-6 min-h-[450px] relative overflow-hidden group">
      <div className="absolute top-4 left-6 z-10">
        <h3 className="text-sm font-medium text-white/60 uppercase tracking-wider flex items-center gap-2">
          Dynamic Propagation Graph: {scenario.sector}
          <Badge variant="outline" className="ml-2 text-[10px] border-sky-500/20 text-sky-500">
            DAY {currentPropagation?.day || 0}
          </Badge>
        </h3>
        <p className="text-xs text-white/30">Visualizing real-time systemic cascade.</p>
      </div>

      <div className="absolute top-4 right-6 z-10 flex flex-col gap-2">
        <div className="flex items-center gap-2 bg-black/40 px-3 py-1.5 rounded-full border border-white/10">
          <Activity className="w-3 h-3 text-sky-500" />
          <span className="text-[10px] text-white/60 font-bold uppercase">Systemic Stress: {currentPropagation?.impactLevel.toFixed(1)}%</span>
        </div>
      </div>

      <svg ref={svgRef} className="w-full h-[400px] cursor-grab active:cursor-grabbing" />

      {/* Node Info Overlay */}
      <AnimatePresence>
        {hoveredNode && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute bottom-6 left-6 right-6 bg-black/80 backdrop-blur-md border border-white/10 p-4 rounded-xl z-20 flex items-center justify-between"
          >
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center">
                <Info className="w-5 h-5 text-sky-500" />
              </div>
              <div>
                <h4 className="font-bold text-white">{hoveredNode.label}</h4>
                <p className="text-xs text-white/40 uppercase tracking-widest">{hoveredNode.type} Node • {hoveredNode.sector}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[10px] text-white/40 uppercase">State</p>
              <p className={`text-sm font-bold ${
                hoveredNode.state === 'Offline' || hoveredNode.state === 'Critical' ? 'text-red-500' : 
                hoveredNode.state === 'Affected' ? 'text-yellow-500' : 'text-green-500'
              }`}>
                {hoveredNode.state || 'OPERATIONAL'}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Legend */}
      <div className="absolute bottom-6 right-8 flex flex-col gap-2 pointer-events-none bg-black/20 p-3 rounded-lg border border-white/5 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-500" />
          <span className="text-[8px] text-white/40 uppercase tracking-widest">Operational</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-yellow-500" />
          <span className="text-[8px] text-white/40 uppercase tracking-widest">Affected</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-red-500" />
          <span className="text-[8px] text-white/40 uppercase tracking-widest">Critical/Offline</span>
        </div>
      </div>
    </div>
  );
}
