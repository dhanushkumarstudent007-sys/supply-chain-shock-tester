import { SimulationResult } from '../types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ShieldCheck, ArrowRight, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';

interface PreventionPanelProps {
  result: SimulationResult | null;
  isLoading: boolean;
}

export default function PreventionPanel({ result, isLoading }: PreventionPanelProps) {
  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-32 bg-white/5 animate-pulse rounded-xl" />
        ))}
      </div>
    );
  }

  if (!result) return null;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4">
        {result.preventionMeasures.map((measure, i) => (
          <motion.div
            key={measure.title}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="bg-white/5 border-white/10 hover:bg-white/[0.07] transition-colors overflow-hidden group">
              <div className="flex flex-col md:flex-row">
                <div className="w-full md:w-2 bg-green-500/50 group-hover:bg-green-500 transition-colors" />
                <CardContent className="p-6 flex-1">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-green-500/10 flex items-center justify-center">
                        <ShieldCheck className="w-5 h-5 text-green-500" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{measure.title}</CardTitle>
                        <div className="flex gap-2 mt-1">
                          <Badge variant="outline" className="text-[10px] border-white/10 text-white/40">
                            COST: {measure.cost}
                          </Badge>
                          <Badge variant="outline" className="text-[10px] border-green-500/20 text-green-500">
                            EFFECTIVENESS: {(measure.effectiveness * 100).toFixed(0)}%
                          </Badge>
                        </div>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm" className="text-xs text-white/40 hover:text-white">
                      Implementation Guide <ArrowRight className="w-3 h-3 ml-2" />
                    </Button>
                  </div>
                  <p className="text-sm text-white/60 leading-relaxed">
                    {measure.description}
                  </p>
                  
                  <div className="mt-4 flex flex-wrap gap-4">
                    <div className="flex items-center gap-2 text-[10px] text-green-500/60 uppercase font-bold">
                      <CheckCircle2 className="w-3 h-3" />
                      Risk Mitigation
                    </div>
                    <div className="flex items-center gap-2 text-[10px] text-green-500/60 uppercase font-bold">
                      <CheckCircle2 className="w-3 h-3" />
                      Long-term ROI
                    </div>
                  </div>
                </CardContent>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      <Card className="bg-green-500/5 border-green-500/20 p-6">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-green-500 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-6 h-6 text-white" />
          </div>
          <div>
            <h4 className="text-lg font-bold text-green-500 mb-1">Resilience Score Improvement</h4>
            <p className="text-sm text-white/60">
              Implementing these measures can reduce the impact of similar future shocks by up to <strong>75%</strong> and decrease recovery time by <strong>40%</strong>.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
