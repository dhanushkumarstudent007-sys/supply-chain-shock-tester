/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  AlertTriangle, 
  Globe, 
  BarChart3, 
  ShieldCheck, 
  Zap, 
  Truck, 
  Factory, 
  Cpu, 
  Wheat,
  RefreshCw,
  Play,
  SkipForward,
  ChevronRight,
  Target,
  Activity
} from 'lucide-react';
import { SCENARIOS } from './constants';
import { ShockScenario, SimulationResult, NetworkGraphData } from './types';
import { analyzeShock, generateNationalGraph } from './services/geminiService';
import { simulatePropagation, identifyChokepoints } from './services/propagationEngine';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Slider } from '@/components/ui/slider';
import ImpactDashboard from './components/ImpactDashboard';
import NetworkGraph from './components/NetworkGraph';
import PreventionPanel from './components/PreventionPanel';
import ResilienceSimulation from './components/ResilienceSimulation';

export default function App() {
  const [selectedScenario, setSelectedScenario] = useState<ShockScenario | null>(null);
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [graphData, setGraphData] = useState<NetworkGraphData | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [simulationInterval, setSimulationInterval] = useState<NodeJS.Timeout | null>(null);

  const handleSynthesize = async () => {
    setIsSynthesizing(true);
    const data = await generateNationalGraph("United States");
    setGraphData(data);
    setIsSynthesizing(false);
  };

  const handleSimulate = async (scenario: ShockScenario) => {
    let currentGraph = graphData;
    if (!currentGraph) {
      setIsSynthesizing(true);
      currentGraph = await generateNationalGraph("United States");
      setGraphData(currentGraph);
      setIsSynthesizing(false);
    }
    
    setIsSimulating(true);
    setSelectedScenario(scenario);
    setCurrentStep(0);
    
    const analysis = await analyzeShock(scenario);
    
    // Use our custom propagation engine for the dynamic visualization
    const propagation = simulatePropagation(currentGraph, scenario);
    const chokepoints = identifyChokepoints(currentGraph);
    
    setResult({
      ...analysis,
      propagationData: propagation,
      chokepoints
    });
    
    setIsSimulating(false);
  };

  const startAutoPropagation = () => {
    if (simulationInterval) return;
    const interval = setInterval(() => {
      setCurrentStep(prev => (prev + 1) % 10);
    }, 1000);
    setSimulationInterval(interval);
  };

  const stopAutoPropagation = () => {
    if (simulationInterval) {
      clearInterval(simulationInterval);
      setSimulationInterval(null);
    }
  };

  useEffect(() => {
    return () => {
      if (simulationInterval) clearInterval(simulationInterval);
    };
  }, [simulationInterval]);

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white font-sans selection:bg-sky-500/30">
      {/* Header */}
      <header className="border-b border-white/10 bg-black/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-sky-600 rounded flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight uppercase">SupplyChain <span className="text-sky-500">Sentinel</span></h1>
          </div>
          <div className="flex items-center gap-4">
            <Button 
              variant="outline" 
              size="sm" 
              className="border-sky-500/20 text-sky-500 hover:bg-sky-500/10"
              onClick={handleSynthesize}
              disabled={isSynthesizing}
            >
              {isSynthesizing ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : <RefreshCw className="w-4 h-4 mr-2" />}
              Synthesize Network
            </Button>
            <Badge variant="outline" className="border-white/20 text-white/60">v2.1.0 Enterprise</Badge>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Simulator Controls */}
        <div className="lg:col-span-4 space-y-6">
          <section>
            <div className="flex items-center gap-2 mb-4">
              <AlertTriangle className="w-5 h-5 text-sky-500" />
              <h2 className="text-lg font-semibold italic font-serif">Shock Scenarios</h2>
            </div>
            <ScrollArea className="h-[calc(100vh-250px)] pr-4">
              <div className="space-y-3">
                {SCENARIOS.map((scenario) => (
                  <Card 
                    key={scenario.id}
                    className={`bg-white/5 border-white/10 hover:border-sky-500/50 transition-all cursor-pointer group ${selectedScenario?.id === scenario.id ? 'ring-2 ring-sky-500 border-transparent' : ''}`}
                    onClick={() => handleSimulate(scenario)}
                  >
                    <CardHeader className="p-4">
                      <div className="flex justify-between items-start mb-1">
                        <Badge className="bg-sky-500/10 text-sky-500 border-none text-[10px] uppercase tracking-wider px-1.5 py-0">
                          {scenario.sector}
                        </Badge>
                        <span className="text-[10px] text-white/40 font-mono">INTENSITY: {(scenario.intensity * 100).toFixed(0)}%</span>
                      </div>
                      <CardTitle className="text-base group-hover:text-sky-400 transition-colors">{scenario.name}</CardTitle>
                      <CardDescription className="text-xs text-white/50 line-clamp-2">
                        {scenario.description}
                      </CardDescription>
                    </CardHeader>
                  </Card>
                ))}
              </div>
            </ScrollArea>
          </section>
        </div>

        {/* Right Column: Visualization & Results */}
        <div className="lg:col-span-8 space-y-6">
          <AnimatePresence mode="wait">
            {!selectedScenario ? (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="h-full flex flex-col items-center justify-center text-center p-12 bg-white/5 border border-dashed border-white/10 rounded-2xl"
              >
                <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-6 animate-pulse">
                  <Globe className="w-10 h-10 text-white/20" />
                </div>
                <h3 className="text-2xl font-bold mb-2">Initialize Economic Defense</h3>
                <p className="text-white/40 max-w-md mb-6">
                  Synthesize a national supply chain network and select a shock scenario to begin systemic stress testing.
                </p>
                <Button onClick={handleSynthesize} disabled={isSynthesizing} className="bg-sky-600 hover:bg-sky-700">
                  {isSynthesizing ? "Synthesizing..." : "Synthesize National Graph"}
                </Button>
              </motion.div>
            ) : (
              <motion.div 
                key={selectedScenario.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-6"
              >
                {/* Status Bar */}
                <div className="flex items-center justify-between bg-sky-500/10 border border-sky-500/20 p-4 rounded-xl">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-sky-500 rounded-lg flex items-center justify-center">
                      {isSimulating ? (
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <Zap className="w-5 h-5 text-white" />
                      )}
                    </div>
                    <div>
                      <h3 className="font-bold text-sky-500 uppercase tracking-widest text-xs">Active Simulation</h3>
                      <p className="text-lg font-semibold">{selectedScenario.name}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <p className="text-xs text-white/40 uppercase font-mono">Current GDP Loss</p>
                      <p className="text-2xl font-bold text-red-500">
                        {result ? `$${result.propagationData[currentStep].totalGdpLoss.toFixed(1)}B` : 'Calculating...'}
                      </p>
                    </div>
                    <div className="h-10 w-px bg-white/10" />
                    <div className="text-right">
                      <p className="text-xs text-white/40 uppercase font-mono">Resilience</p>
                      <p className="text-2xl font-bold text-sky-500">
                        {result ? `${result.resilienceScore}%` : '--'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Simulation Controls */}
                <Card className="bg-white/5 border-white/10 p-4">
                  <div className="flex items-center justify-between gap-8">
                    <div className="flex items-center gap-2">
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        className="text-white/60 hover:text-white"
                        onClick={() => setCurrentStep(prev => Math.max(0, prev - 1))}
                      >
                        <SkipForward className="w-4 h-4 rotate-180" />
                      </Button>
                      <Button 
                        size="sm" 
                        className="bg-sky-600 hover:bg-sky-700"
                        onClick={simulationInterval ? stopAutoPropagation : startAutoPropagation}
                      >
                        {simulationInterval ? <Zap className="w-4 h-4 mr-2" /> : <Play className="w-4 h-4 mr-2" />}
                        {simulationInterval ? "Pause" : "Play Propagation"}
                      </Button>
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        className="text-white/60 hover:text-white"
                        onClick={() => setCurrentStep(prev => (prev + 1) % 9)}
                      >
                        <SkipForward className="w-4 h-4" />
                      </Button>
                    </div>
                    <div className="flex-1 space-y-2">
                      <div className="flex justify-between text-[10px] text-white/40 uppercase font-bold">
                        <span>Timeline Propagation</span>
                        <span>Day {currentStep * 10}</span>
                      </div>
                      <Slider 
                        value={[currentStep]} 
                        max={9} 
                        step={1} 
                        onValueChange={(val: number[]) => setCurrentStep(val[0])}
                        className="[&_[role=slider]]:bg-sky-500"
                      />
                    </div>
                  </div>
                </Card>

                {/* Tabs for different views */}
                <Tabs defaultValue="supply-chain" className="w-full">
                  <TabsList className="bg-white/5 border border-white/10 p-1 mb-6">
                    <TabsTrigger value="supply-chain" className="data-[state=active]:bg-sky-500 data-[state=active]:text-white">
                      <Truck className="w-4 h-4 mr-2" />
                      Dynamic Graph
                    </TabsTrigger>
                    <TabsTrigger value="impact" className="data-[state=active]:bg-sky-500 data-[state=active]:text-white">
                      <BarChart3 className="w-4 h-4 mr-2" />
                      Impact Analysis
                    </TabsTrigger>
                    <TabsTrigger value="resilience" className="data-[state=active]:bg-sky-500 data-[state=active]:text-white">
                      <ShieldCheck className="w-4 h-4 mr-2" />
                      National Resilience
                    </TabsTrigger>
                    <TabsTrigger value="chokepoints" className="data-[state=active]:bg-sky-500 data-[state=active]:text-white">
                      <Target className="w-4 h-4 mr-2" />
                      Chokepoints
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="supply-chain" className="mt-0">
                    <NetworkGraph scenario={selectedScenario} result={result} currentStep={currentStep} />
                  </TabsContent>

                  <TabsContent value="impact" className="mt-0">
                    <ImpactDashboard result={result} isLoading={isSimulating} />
                  </TabsContent>

                  <TabsContent value="resilience" className="mt-0">
                    <ResilienceSimulation result={result} isLoading={isSimulating} />
                  </TabsContent>

                  <TabsContent value="chokepoints" className="mt-0">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {result?.chokepoints.map((id, i) => (
                        <Card key={id} className="bg-white/5 border-white/10 overflow-hidden relative group">
                          <div className="absolute top-0 right-0 p-2 opacity-20 group-hover:opacity-100 transition-opacity">
                            <Target className="w-8 h-8 text-red-500" />
                          </div>
                          <CardHeader>
                            <Badge variant="outline" className="w-fit mb-2 border-red-500/20 text-red-500">CRITICAL NODE {i + 1}</Badge>
                            <CardTitle className="text-lg">{id.split('_').pop()}</CardTitle>
                          </CardHeader>
                          <CardContent>
                            <p className="text-xs text-white/40 mb-4">High systemic centrality. Failure cascades to {4 + i} downstream industries.</p>
                            <div className="flex items-center justify-between text-[10px] text-white/60 uppercase font-bold">
                              <span>Risk Score</span>
                              <span className="text-red-500">{(90 - i * 5)}%</span>
                            </div>
                            <div className="h-1 w-full bg-white/5 rounded-full mt-1 overflow-hidden">
                              <div className="h-full bg-red-500" style={{ width: `${90 - i * 5}%` }} />
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </TabsContent>
                </Tabs>

                {/* AI Insights Footer */}
                {result && (
                  <Card className="bg-white/5 border-white/10 overflow-hidden">
                    <div className="bg-sky-500/20 px-4 py-2 flex items-center gap-2 border-b border-white/10">
                      <Cpu className="w-4 h-4 text-sky-400" />
                      <span className="text-[10px] font-bold uppercase tracking-widest text-sky-400">Gemini AI Strategic Insights</span>
                    </div>
                    <CardContent className="p-6">
                      <p className="text-white/80 leading-relaxed italic font-serif text-lg">
                        "{result.aiInsights}"
                      </p>
                    </CardContent>
                  </Card>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Background Decor */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-sky-500/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/5 blur-[120px] rounded-full" />
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay" />
      </div>
    </div>
  );
}
