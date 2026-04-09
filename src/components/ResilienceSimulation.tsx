import { SimulationResult } from '../types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { motion } from 'motion/react';
import { Shield, Activity, TrendingUp, AlertCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface ResilienceSimulationProps {
  result: SimulationResult | null;
  isLoading: boolean;
}

export default function ResilienceSimulation({ result, isLoading }: ResilienceSimulationProps) {
  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-64 bg-white/5 animate-pulse rounded-xl" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 bg-white/5 animate-pulse rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (!result) return null;

  const resilienceColor = result.resilienceScore > 70 ? '#10b981' : result.resilienceScore > 40 ? '#ef4444' : '#ef4444';

  return (
    <div className="space-y-6">
      {/* Resilience Score Hero */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="bg-white/5 border-white/10 lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-white/60 uppercase tracking-wider flex items-center gap-2">
              <Shield className="w-4 h-4" />
              National Resilience Score
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center py-6">
            <div className="relative w-32 h-32 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="64"
                  cy="64"
                  r="58"
                  stroke="currentColor"
                  strokeWidth="8"
                  fill="transparent"
                  className="text-white/5"
                />
                <motion.circle
                  cx="64"
                  cy="64"
                  r="58"
                  stroke={resilienceColor}
                  strokeWidth="8"
                  fill="transparent"
                  strokeDasharray="364.4"
                  initial={{ strokeDashoffset: 364.4 }}
                  animate={{ strokeDashoffset: 364.4 - (364.4 * result.resilienceScore) / 100 }}
                  transition={{ duration: 1.5, ease: "easeOut" }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-4xl font-bold" style={{ color: resilienceColor }}>{result.resilienceScore}</span>
                <span className="text-[10px] text-white/40 uppercase font-bold">Index</span>
              </div>
            </div>
            <div className="mt-4 text-center">
              <Badge variant="outline" className="border-white/10 text-white/60">
                {result.resilienceScore > 70 ? 'High Resilience' : result.resilienceScore > 40 ? 'Moderate Risk' : 'Critical Vulnerability'}
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Propagation Chart */}
        <Card className="bg-white/5 border-white/10 lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-medium text-white/60 uppercase tracking-wider flex items-center gap-2">
              <Activity className="w-4 h-4" />
              Shock Propagation Timeline
            </CardTitle>
            <div className="flex gap-2">
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-sky-500" />
                <span className="text-[10px] text-white/40 uppercase">Impact Level</span>
              </div>
            </div>
          </CardHeader>
          <CardContent className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={result.propagationData}>
                <defs>
                  <linearGradient id="colorImpact" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                <XAxis 
                  dataKey="day" 
                  stroke="#ffffff20" 
                  fontSize={10} 
                  tickFormatter={(val) => `Day ${val}`}
                />
                <YAxis stroke="#ffffff20" fontSize={10} hide />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #ffffff10', borderRadius: '8px' }}
                  itemStyle={{ color: '#0ea5e9' }}
                  labelStyle={{ color: '#ffffff40', fontSize: '10px' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="impactLevel" 
                  stroke="#0ea5e9" 
                  fillOpacity={1} 
                  fill="url(#colorImpact)" 
                  strokeWidth={2}
                />
                <ReferenceLine y={80} stroke="#ef4444" strokeDasharray="3 3" label={{ value: 'Critical Threshold', position: 'right', fill: '#ef4444', fontSize: 8 }} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Propagation Insights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-white/5 border-white/10">
          <CardHeader>
            <CardTitle className="text-[10px] font-bold text-white/40 uppercase tracking-widest flex items-center gap-2">
              <TrendingUp className="w-3 h-3" />
              Peak Impact Day
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">Day {result.propagationData.reduce((prev, curr) => prev.impactLevel > curr.impactLevel ? prev : curr).day}</p>
            <p className="text-xs text-white/40 mt-1">Maximum systemic stress reached</p>
          </CardContent>
        </Card>

        <Card className="bg-white/5 border-white/10">
          <CardHeader>
            <CardTitle className="text-[10px] font-bold text-white/40 uppercase tracking-widest flex items-center gap-2">
              <AlertCircle className="w-3 h-3" />
              Systemic Contagion
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{result.propagationData[result.propagationData.length - 1].affectedSectors.length} Sectors</p>
            <p className="text-xs text-white/40 mt-1">Total sectors impacted by Day 90</p>
          </CardContent>
        </Card>

        <Card className="bg-white/5 border-white/10">
          <CardHeader>
            <CardTitle className="text-[10px] font-bold text-white/40 uppercase tracking-widest flex items-center gap-2">
              <Shield className="w-3 h-3" />
              Resilience Buffer
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{100 - result.resilienceScore}%</p>
            <p className="text-xs text-white/40 mt-1">Remaining capacity before failure</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
