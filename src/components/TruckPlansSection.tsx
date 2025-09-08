"use client";

import { useEffect, useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { AlertCircle } from "lucide-react";

type TruckPlan = {
  route: string[];
  steps: Array<{ step: number; action: string; from: string; to: string; notes: string | null }>;
  constraints: any;
  summary: any;
};

export default function TruckPlansSection() {
  const [data, setData] = useState<Record<string, TruckPlan>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/truck-plans", { cache: "no-store" });
        if (!res.ok) throw new Error("Failed to load plans");
        const json = await res.json();
        setData(json || {});
      } catch (e: any) {
        setError(e?.message || "Error fetching plans");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const truckKeys = useMemo(() => Object.keys(data).sort(), [data]);

  if (loading) {
    return (
      <div className="p-6">
        <Card className="bg-card border-border">
          <CardContent className="py-10 text-center text-muted-foreground">Loading truck plans from database…</CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <Card className="bg-card border-border">
          <CardContent className="py-10 text-center text-destructive flex items-center justify-center gap-2">
            <AlertCircle className="h-4 w-4" /> {error}
          </CardContent>
        </Card>
      </div>
    );
  }

  if (truckKeys.length === 0) {
    return (
      <div className="p-6">
        <Card className="bg-card border-border">
          <CardContent className="py-10 text-center text-muted-foreground">No plans stored yet. POST to /api/truck-plans to add data.</CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {truckKeys.map((key) => {
        const plan = data[key];
        const flags: Array<{ level: string; message: string }> = plan.constraints?.flags || [];
        const violations: string[] = plan.summary?.violations || [];
        return (
          <Card key={key} className="bg-card border-border">
            <CardHeader className="pb-4 flex flex-col md:flex-row md:items-center md:justify-between gap-2">
              <CardTitle className="text-card-foreground">{key}</CardTitle>
              <div className="flex flex-wrap gap-2">
                <Badge variant="secondary" className="text-xs">{plan.summary?.type || "Unknown"}</Badge>
                {typeof plan.summary?.capacity_t === "number" && (
                  <Badge variant="secondary" className="text-xs">Capacity: {plan.summary.capacity_t}t</Badge>
                )}
                {typeof plan.summary?.load_t === "number" && (
                  <Badge variant="secondary" className="text-xs">Load: {plan.summary.load_t}t</Badge>
                )}
                {typeof plan.summary?.total_distance_km_estimated === "number" && (
                  <Badge variant="secondary" className="text-xs">Dist: {plan.summary.total_distance_km_estimated} km</Badge>
                )}
                {typeof plan.summary?.total_time_min_estimated === "number" && (
                  <Badge variant="secondary" className="text-xs">Time: {plan.summary.total_time_min_estimated} min</Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-medium text-card-foreground mb-2">Route</h4>
                <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
                  {plan.route?.map((stop, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <span className="px-2 py-1 rounded bg-muted text-card-foreground">{idx + 1}</span>
                      <span>{stop}</span>
                    </div>
                  ))}
                </div>
              </div>

              <Separator />

              <div>
                <h4 className="font-medium text-card-foreground mb-2">Steps</h4>
                <div className="space-y-2">
                  {plan.steps?.map((s) => (
                    <div key={s.step} className="p-2 rounded bg-muted text-sm text-card-foreground flex items-center justify-between">
                      <div>
                        <span className="font-medium mr-2">#{s.step}</span>
                        {s.action}: {s.from} → {s.to}
                      </div>
                      {s.notes && <span className="text-muted-foreground">{s.notes}</span>}
                    </div>
                  ))}
                </div>
              </div>

              <Separator />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium text-card-foreground mb-2">Constraints</h4>
                  <div className="space-y-1 text-sm">
                    {typeof plan.constraints?.utilization_pct === "number" && (
                      <div>Utilization: {plan.constraints.utilization_pct}%</div>
                    )}
                    {typeof plan.constraints?.time_window_min === "number" && (
                      <div>Time Window: {plan.constraints.time_window_min} min</div>
                    )}
                    {(flags || []).map((f, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <Badge className={
                          f.level === "error" ? "bg-red-500/20 text-red-400" : f.level === "warn" ? "bg-yellow-500/20 text-yellow-400" : "bg-green-500/20 text-green-400"
                        }>
                          {f.level}
                        </Badge>
                        <span className="text-muted-foreground">{f.message}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <h4 className="font-medium text-card-foreground mb-2">Violations</h4>
                  <div className="space-y-1 text-sm">
                    {(violations || []).length === 0 ? (
                      <div className="text-muted-foreground">None</div>
                    ) : (
                      violations.map((v, i) => <div key={i} className="text-red-400">{String(v)}</div>)
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}



