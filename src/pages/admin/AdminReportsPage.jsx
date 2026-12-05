import { format, isSameMonth, startOfMonth, subMonths } from "date-fns";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Car, Download, FileText, Users, Wallet } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/common/PageHeader";
import { StatCard } from "@/components/common/StatCard";
import { DocumentStatusChart } from "@/components/charts/DocumentStatusChart";
import { useDataStore } from "@/store/dataStore";
import { getExpiryStatus } from "@/utils/expiry";
import { formatCurrency, formatDate, titleCase } from "@/utils/format";

function csvEscape(value) {
  const text = value == null ? "" : String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function downloadCsv(filename, rows) {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const content = [
    headers.join(","),
    ...rows.map((row) => headers.map((header) => csvEscape(row[header])).join(",")),
  ].join("\n");
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export default function AdminReportsPage() {
  const users = useDataStore((state) => state.users);
  const vehicles = useDataStore((state) => state.vehicles);
  const documents = useDataStore((state) => state.documents);
  const payments = useDataStore((state) => state.payments);

  const userMap = Object.fromEntries(users.map((user) => [user.id, user]));
  const vehicleMap = Object.fromEntries(vehicles.map((vehicle) => [vehicle.id, vehicle]));
  const revenue = payments
    .filter((payment) => payment.status === "successful")
    .reduce((total, payment) => total + Number(payment.amount || 0), 0);

  const statusCounts = documents.reduce(
    (acc, document) => {
      const status = getExpiryStatus(document.expirationDate);
      acc[status.key] = (acc[status.key] || 0) + 1;
      return acc;
    },
    { valid: 0, expiring: 0, expired: 0, unknown: 0 }
  );

  const vehicleTypeData = [...new Set(vehicles.map((vehicle) => vehicle.type))].map((type) => ({
    name: titleCase(type),
    value: vehicles.filter((vehicle) => vehicle.type === type).length,
  }));

  const revenueData = Array.from({ length: 6 }).map((_, index) => {
    const month = startOfMonth(subMonths(new Date(), 5 - index));
    const total = payments
      .filter((payment) => payment.status === "successful" && isSameMonth(new Date(payment.paidAt), month))
      .reduce((sum, payment) => sum + Number(payment.amount || 0), 0);
    return { name: format(month, "MMM"), revenue: total };
  });

  const exportDocuments = () => {
    downloadCsv(
      "haverity-hvhy-documents.csv",
      documents.map((document) => ({
        "Registration number": vehicleMap[document.vehicleId]?.registrationNumber || "",
        Owner: userMap[document.ownerId]?.companyName || userMap[document.ownerId]?.fullName || "",
        Document: document.name,
        Number: document.number,
        Category: titleCase(document.category),
        Issued: formatDate(document.issueDate),
        Expires: formatDate(document.expirationDate),
        "Expiry status": getExpiryStatus(document.expirationDate).label,
        Verification: titleCase(document.verificationStatus),
      }))
    );
  };

  const exportVehicles = () => {
    downloadCsv(
      "haverity-hvhy-vehicles.csv",
      vehicles.map((vehicle) => ({
        "Registration number": vehicle.registrationNumber,
        Make: vehicle.make,
        Model: vehicle.model,
        Year: vehicle.year,
        Type: vehicle.type,
        Category: vehicle.category,
        Owner: userMap[vehicle.ownerId]?.companyName || userMap[vehicle.ownerId]?.fullName || "",
        Documents: documents.filter((document) => document.vehicleId === vehicle.id).length,
      }))
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports"
        description="Platform-wide document health, fleet mix and revenue reporting."
        actions={
          <>
            <Button variant="outline" onClick={exportVehicles}><Download className="h-4 w-4" /> Vehicles CSV</Button>
            <Button variant="accent" onClick={exportDocuments}><Download className="h-4 w-4" /> Documents CSV</Button>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Accounts" value={users.length} icon={Users} hint={`${users.filter((user) => user.accountType === "corporate").length} corporate`} />
        <StatCard label="Vehicles" value={vehicles.length} icon={Car} hint={`${vehicleTypeData.length} types`} />
        <StatCard label="Documents" value={documents.length} icon={FileText} hint={`${statusCounts.expired} expired`} />
        <StatCard label="Revenue" value={formatCurrency(revenue)} icon={Wallet} tone="success" hint="Successful payments" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <DocumentStatusChart counts={statusCounts} />
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Revenue (last 6 months)</CardTitle>
            <CardDescription>Successful subscription payments.</CardDescription>
          </CardHeader>
          <CardContent className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 12 }}
                  width={54}
                  tickFormatter={(value) => `₦${Math.round(value / 1000)}k`}
                />
                <Tooltip formatter={(value) => formatCurrency(value)} />
                <Bar dataKey="revenue" fill="#0D620C" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Vehicles by type</CardTitle>
            <CardDescription>Private and commercial fleet composition.</CardDescription>
          </CardHeader>
          <CardContent className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={vehicleTypeData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fontSize: 12 }} width={30} />
                <Tooltip />
                <Bar dataKey="value" name="Vehicles" fill="#1E3252" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Document health summary</CardTitle>
            <CardDescription>Quick reconciliation figures for export.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="divide-y">
              {[
                { label: "Valid documents", value: statusCounts.valid, tone: "text-success" },
                { label: "Expiring soon", value: statusCounts.expiring, tone: "text-warning" },
                { label: "Expired", value: statusCounts.expired, tone: "text-destructive" },
                { label: "Pending verification", value: documents.filter((document) => document.verificationStatus === "pending").length, tone: "text-navy" },
                { label: "Corporate accounts", value: users.filter((user) => user.accountType === "corporate").length, tone: "text-navy" },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between py-3 text-sm">
                  <span className="text-muted-foreground">{item.label}</span>
                  <span className={`font-semibold ${item.tone}`}>{item.value}</span>
                </div>
              ))}
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Button variant="outline" onClick={exportVehicles}><Download className="h-4 w-4" /> Vehicles</Button>
              <Button variant="outline" onClick={exportDocuments}><Download className="h-4 w-4" /> Documents</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
