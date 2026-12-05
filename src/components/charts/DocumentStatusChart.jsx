import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

const COLORS = { valid: "#199B65", expiring: "#F2A93B", expired: "#DC4C4C", unknown: "#758293" };

export function DocumentStatusChart({ counts }) {
  const data = [
    { key: "valid", name: "Valid", value: counts.valid || 0 },
    { key: "expiring", name: "Expiring Soon", value: counts.expiring || 0 },
    { key: "expired", name: "Expired", value: counts.expired || 0 },
  ].filter((item) => item.value > 0);

  const total = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle>Document status</CardTitle>
        <CardDescription>Distribution of tracked documents</CardDescription>
      </CardHeader>
      <CardContent>
        {total === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">No documents to chart yet.</p>
        ) : (
          <div className="flex flex-col items-center gap-4 sm:flex-row">
            <div className="relative h-44 w-44 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={data} dataKey="value" nameKey="name" innerRadius={52} outerRadius={78} paddingAngle={2} strokeWidth={0}>
                    {data.map((entry) => (
                      <Cell key={entry.key} fill={COLORS[entry.key]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ borderRadius: 8, border: "1px solid #E5E9F0", fontSize: 12 }}
                    formatter={(value, name) => [`${value} document(s)`, name]}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-display text-2xl font-bold text-navy">{total}</span>
                <span className="text-[10px] uppercase tracking-wide text-muted-foreground">Documents</span>
              </div>
            </div>
            <ul className="w-full space-y-2">
              {[
                { key: "valid", label: "Valid", value: counts.valid || 0 },
                { key: "expiring", label: "Expiring Soon", value: counts.expiring || 0 },
                { key: "expired", label: "Expired", value: counts.expired || 0 },
              ].map((item) => (
                <li key={item.key} className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 text-muted-foreground">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: COLORS[item.key] }} />
                    {item.label}
                  </span>
                  <span className="font-semibold text-navy">{item.value}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
