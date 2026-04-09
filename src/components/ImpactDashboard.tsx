import { SimulationResult } from '../types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { motion } from 'motion/react';
import { Clock, TrendingDown } from 'lucide-react';

interface ImpactDashboardProps {
  result: SimulationResult | null;
  isLoading: boolean;
}

const COLORS = ['#0ea5e9', '#3b82f6', '#10b981', '#a855f7', '#eab308'];

export default function ImpactDashboard({ result, isLoading }: ImpactDashboardProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-48 bg-white/5 animate-pulse rounded-xl" />
        ))}
      </div>
    );
  }

  if (!result) return null;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Sector Impact Chart */}
        <Card className="bg-white/5 border-white/10 md:col-span-2">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-white/60 uppercase tracking-wider">Sector-Specific Impact (%)</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={result.sectorImpacts}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                <XAxis 
                  dataKey="sector" 
                  stroke="#ffffff40" 
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis 
                  stroke="#ffffff40" 
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `${value}%`}
                />
                <Tooltip 
                  cursor={{ fill: '#ffffff05' }}
                  contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #ffffff10', borderRadius: '8px' }}
                  itemStyle={{ color: '#0ea5e9' }}
                />
                <Bar dataKey="impact" radius={[4, 4, 0, 0]}>
                  {result.sectorImpacts.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} fillOpacity={0.8} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Recovery Times */}
        <Card className="bg-white/5 border-white/10">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-white/60 uppercase tracking-wider flex items-center gap-2">
              <Clock className="w-4 h-4" />
              Est. Recovery Timeline
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {result.sectorImpacts.map((sector, i) => (
                <div key={sector.sector} className="flex items-center justify-between">
                  <span className="text-sm text-white/80">{sector.sector}</span>
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 w-24 bg-white/10 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${sector.impact}%` }}
                        className="h-full bg-sky-500"
                        transition={{ delay: i * 0.1, duration: 1 }}
                      />
                    </div>
                    <span className="text-xs font-mono text-white/40">{sector.recoveryTime}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Economic Summary */}
        <Card className="bg-white/5 border-white/10">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-white/60 uppercase tracking-wider flex items-center gap-2">
              <TrendingDown className="w-4 h-4" />
              Economic Fallout
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <p className="text-xs text-white/40 mb-1">GLOBAL GDP LOSS</p>
              <p className="text-3xl font-bold text-red-500">-${result.totalGdpLoss.toLocaleString()}B</p>
            </div>
            <Separator className="bg-white/10" />
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-[10px] text-white/40 uppercase">Intensity</p>
                <p className="text-lg font-semibold">{(result.scenario.intensity * 100).toFixed(0)}%</p>
              </div>
              <div>
                <p className="text-[10px] text-white/40 uppercase">Disruption</p>
                <p className="text-lg font-semibold">{(result.scenario.supplyChainDisruption * 100).toFixed(0)}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
