import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { TrendingUp, Package, Users, MapPin, Download, Filter } from "lucide-react";
import { useState } from "react";
import type { Batch, Farmer, Collector, Factory } from "@/data/types";

interface AnalyticsDashboardProps {
  batches: Batch[];
  farmers: Farmer[];
  collectors: Collector[];
  factories: Factory[];
  onExportPDF: () => void;
}

export const AnalyticsDashboard = ({ 
  batches, farmers, collectors, factories, onExportPDF 
}: AnalyticsDashboardProps) => {
  const [selectedDistrict, setSelectedDistrict] = useState<string>("all");
  const [selectedTimeRange, setSelectedTimeRange] = useState<string>("all");

  // Analytics calculations
  const totalVolume = batches.reduce((sum, b) => sum + b.totalKg, 0);
  const averagePrice = farmers.reduce((sum, f) => sum + f.totalEarnings, 0) / totalVolume;
  const verificationRate = batches.filter(b => 
    b.journeySteps.every(s => s.status === "verified")
  ).length / batches.length * 100;

  // Price escalation data
  const priceEscalationData = [
    { stage: "Farmer", price: 45, volume: totalVolume },
    { stage: "Collector", price: 65, volume: totalVolume * 0.95 },
    { stage: "Factory", price: 120, volume: totalVolume * 0.90 },
    { stage: "Distributor", price: 180, volume: totalVolume * 0.88 },
    { stage: "Retailer", price: 250, volume: totalVolume * 0.85 },
  ];

  // District distribution
  const districtData = farmers.reduce((acc, farmer) => {
    const district = farmer.district;
    if (!acc[district]) {
      acc[district] = { district, farmers: 0, volume: 0 };
    }
    acc[district].farmers++;
    acc[district].volume += farmer.harvests.reduce((sum, h) => sum + h.kg, 0);
    return acc;
  }, {} as Record<string, any>);

  const districtArray = Object.values(districtData).slice(0, 10);

  // Quality distribution
  const qualityData = [
    { grade: "Grade A", count: 245, percentage: 65 },
    { grade: "Grade B", count: 98, percentage: 26 },
    { grade: "Grade C", count: 34, percentage: 9 },
  ];

  // Payment status distribution  
  const paymentStatusData = [
    { status: "Paid", count: 156, amount: 2400000 },
    { status: "Pending", count: 23, amount: 340000 },
    { status: "Partial", count: 12, amount: 150000 },
  ];

  // Processing efficiency over time
  const efficiencyData = [
    { month: "Jan", efficiency: 87 },
    { month: "Feb", efficiency: 89 },
    { month: "Mar", efficiency: 92 },
    { month: "Apr", efficiency: 88 },
    { month: "May", efficiency: 94 },
    { month: "Jun", efficiency: 91 },
  ];

  const COLORS = ['hsl(var(--success))', 'hsl(var(--warning))', 'hsl(var(--destructive))'];

  return (
    <div className="space-y-6 p-6 bg-gradient-to-br from-background to-secondary/20 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold gradient-text">Analytics Dashboard</h1>
          <p className="text-muted-foreground">State-wide Ayurvedic Herb Traceability Insights</p>
        </div>
        
        <div className="flex items-center gap-4">
          <Select value={selectedDistrict} onValueChange={setSelectedDistrict}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Select District" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Districts</SelectItem>
              {districtArray.map((d: any) => (
                <SelectItem key={d.district} value={d.district}>{d.district}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <Button onClick={onExportPDF} className="btn-hero">
            <Download className="w-4 h-4 mr-2" />
            Export PDF
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="analytics-card">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-lg bg-primary/10">
              <Package className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Volume</p>
              <p className="text-2xl font-bold">{(totalVolume/1000).toFixed(1)}T</p>
            </div>
          </div>
        </Card>

        <Card className="analytics-card">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-lg bg-success/10">
              <Users className="w-6 h-6 text-success" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Active Farmers</p>
              <p className="text-2xl font-bold">{farmers.length}</p>
            </div>
          </div>
        </Card>

        <Card className="analytics-card">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-lg bg-warning/10">
              <TrendingUp className="w-6 h-6 text-warning" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Avg Price</p>
              <p className="text-2xl font-bold">₹{averagePrice.toFixed(0)}/kg</p>
            </div>
          </div>
        </Card>

        <Card className="analytics-card">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-lg bg-accent/10">
              <MapPin className="w-6 h-6 text-accent-foreground" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Verification Rate</p>
              <p className="text-2xl font-bold">{verificationRate.toFixed(1)}%</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Price Escalation Chart */}
        <Card className="analytics-card">
          <h3 className="text-lg font-semibold mb-4">Price Escalation Through Supply Chain</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={priceEscalationData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="stage" stroke="hsl(var(--muted-foreground))" />
              <YAxis stroke="hsl(var(--muted-foreground))" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px"
                }}
              />
              <Bar dataKey="price" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* District Distribution */}
        <Card className="analytics-card">
          <h3 className="text-lg font-semibold mb-4">Top Districts by Volume</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={districtArray}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis 
                dataKey="district" 
                stroke="hsl(var(--muted-foreground))"
                angle={-45}
                textAnchor="end"
                height={100}
              />
              <YAxis stroke="hsl(var(--muted-foreground))" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px"
                }}
              />
              <Bar dataKey="volume" fill="hsl(var(--success))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Quality Distribution */}
        <Card className="analytics-card">
          <h3 className="text-lg font-semibold mb-4">Quality Grade Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={qualityData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ grade, percentage }) => `${grade}: ${percentage}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="count"
              >
                {qualityData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </Card>

        {/* Processing Efficiency Trend */}
        <Card className="analytics-card">
          <h3 className="text-lg font-semibold mb-4">Processing Efficiency Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={efficiencyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" />
              <YAxis stroke="hsl(var(--muted-foreground))" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px"
                }}
              />
              <Line 
                type="monotone" 
                dataKey="efficiency" 
                stroke="hsl(var(--primary))" 
                strokeWidth={3}
                dot={{ r: 6, fill: "hsl(var(--primary))" }}
              />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Payment Status Table */}
      <Card className="analytics-card">
        <h3 className="text-lg font-semibold mb-4">Payment Status Overview</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left p-3">Status</th>
                <th className="text-left p-3">Count</th>
                <th className="text-left p-3">Amount</th>
                <th className="text-left p-3">Percentage</th>
              </tr>
            </thead>
            <tbody>
              {paymentStatusData.map((item) => (
                <tr key={item.status} className="border-b border-border/50">
                  <td className="p-3">
                    <Badge className={
                      item.status === "Paid" ? "status-verified" :
                      item.status === "Pending" ? "status-pending" : "status-flagged"
                    }>
                      {item.status}
                    </Badge>
                  </td>
                  <td className="p-3">{item.count}</td>
                  <td className="p-3">₹{(item.amount/100000).toFixed(1)}L</td>
                  <td className="p-3">
                    {((item.count / paymentStatusData.reduce((sum, p) => sum + p.count, 0)) * 100).toFixed(1)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};