import { ShockScenario, SimulationResult } from '../types';
import { motion } from 'motion/react';
import { Factory, Truck, ShoppingCart, Globe, AlertCircle } from 'lucide-react';

interface SupplyChainGraphProps {
  scenario: ShockScenario;
  result: SimulationResult | null;
}

const nodes = [
  { id: 'raw', label: 'Raw Materials', icon: Globe, x: 10, y: 50 },
  { id: 'mfg', label: 'Manufacturing', icon: Factory, x: 35, y: 50 },
  { id: 'logistics', label: 'Logistics Hub', icon: Truck, x: 65, y: 50 },
  { id: 'retail', label: 'Global Markets', icon: ShoppingCart, x: 90, y: 50 },
];

export default function SupplyChainGraph({ scenario, result }: SupplyChainGraphProps) {
  const disruptionLevel = scenario.supplyChainDisruption;

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-8 min-h-[400px] relative overflow-hidden">
      <div className="absolute top-4 left-6">
        <h3 className="text-sm font-medium text-white/60 uppercase tracking-wider">Supply Chain Propagation Map</h3>
        <p className="text-xs text-white/30">Visualizing disruption flow from source to market</p>
      </div>

      <div className="mt-12 relative h-[250px] w-full">
        {/* Connection Lines */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none">
          {nodes.slice(0, -1).map((node, i) => {
            const nextNode = nodes[i + 1];
            const isDisrupted = i >= (1 - disruptionLevel) * nodes.length - 1;
            
            return (
              <g key={`link-${i}`}>
                <line 
                  x1={`${node.x}%`} 
                  y1={`${node.y}%`} 
                  x2={`${nextNode.x}%`} 
                  y2={`${nextNode.y}%`} 
                  stroke={isDisrupted ? '#ef4444' : '#ffffff20'} 
                  strokeWidth="2"
                  strokeDasharray={isDisrupted ? "4 4" : "0"}
                />
                {!isDisrupted && (
                  <motion.circle
                    r="3"
                    fill="#f97316"
                    initial={{ offsetDistance: "0%" }}
                    animate={{ 
                      cx: [`${node.x}%`, `${nextNode.x}%`],
                      cy: [`${node.y}%`, `${nextNode.y}%`]
                    }}
                    transition={{ 
                      duration: 2, 
                      repeat: Infinity, 
                      ease: "linear",
                      delay: i * 0.5
                    }}
                  />
                )}
              </g>
            );
          })}
        </svg>

        {/* Nodes */}
        {nodes.map((node, i) => {
          const Icon = node.icon;
          const isAffected = i >= (1 - disruptionLevel) * nodes.length - 1;

          return (
            <motion.div
              key={node.id}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: i * 0.1 }}
              className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-3"
              style={{ left: `${node.x}%`, top: `${node.y}%` }}
            >
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-500 ${
                isAffected 
                  ? 'bg-red-500/20 border-2 border-red-500 shadow-[0_0_20px_rgba(239,68,68,0.3)]' 
                  : 'bg-white/10 border border-white/20'
              }`}>
                <Icon className={`w-8 h-8 ${isAffected ? 'text-red-500' : 'text-white/60'}`} />
                {isAffected && (
                  <motion.div 
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-2 -right-2 bg-red-500 rounded-full p-1"
                  >
                    <AlertCircle className="w-4 h-4 text-white" />
                  </motion.div>
                )}
              </div>
              <div className="text-center">
                <p className={`text-xs font-bold uppercase tracking-tighter ${isAffected ? 'text-red-400' : 'text-white/40'}`}>
                  {node.label}
                </p>
                {isAffected && (
                  <p className="text-[10px] text-red-500/60 font-mono">DISRUPTED</p>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="absolute bottom-6 right-8 flex gap-6">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-orange-500" />
          <span className="text-[10px] text-white/40 uppercase tracking-widest">Normal Flow</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-red-500" />
          <span className="text-[10px] text-white/40 uppercase tracking-widest">Bottleneck</span>
        </div>
      </div>
    </div>
  );
}
