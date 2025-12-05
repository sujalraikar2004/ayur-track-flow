import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, ScatterChart, Scatter } from 'recharts';
import Plot from 'react-plotly.js';
import { TrendingUp, Package, Users, MapPin, Download, Filter, Search, Calendar } from "lucide-react";
import { useState, useMemo } from "react";
import type { Batch, Farmer, Collector, Factory, Distributor, Retailer } from "@/data/types";

interface EnhancedAnalyticsDashboardProps {
  batches: Batch[];
  farmers: Farmer[];
  collectors: Collector[];
  factories: Factory[];
  distributors: Distributor[];
  retailers: Retailer[];
  onExportPDF: () => void;
}

export const EnhancedAnalyticsDashboard = ({ 
  batches, farmers, collectors, factories, distributors, retailers, onExportPDF 
}: EnhancedAnalyticsDashboardProps) => {
  const [selectedDistrict, setSelectedDistrict] = useState<string>("all");
  const [selectedTimeRange, setSelectedTimeRange] = useState<string>("all");
  const [selectedProduct, setSelectedProduct] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [activeTab, setActiveTab] = useState("overview");

  // Filter data based on selections
  const filteredBatches = useMemo(() => {
    return batches.filter(batch => {
      const matchesDistrict = selectedDistrict === "all" || 
        batch.farmContributions.some(contrib => 
          farmers.find(f => f.farmerId === contrib.farmerId)?.district === selectedDistrict
        );
      
      const matchesProduct = selectedProduct === "all" || batch.productName === selectedProduct;
      
      const matchesSearch = searchTerm === "" || 
        batch.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        batch.batchId.toLowerCase().includes(searchTerm.toLowerCase());

      return matchesDistrict && matchesProduct && matchesSearch;
    });
  }, [batches, selectedDistrict, selectedProduct, searchTerm, farmers]);

  // Analytics calculations
  const totalVolume = filteredBatches.reduce((sum, b) => sum + b.totalKg, 0);
  const totalValue = farmers.reduce((sum, f) => sum + f.totalEarnings, 0);
  const averagePrice = totalValue / totalVolume;
  const verificationRate = filteredBatches.filter(b => 
    b.journeySteps.every(s => s.status === "verified")
  ).length / filteredBatches.length * 100;

  // District data for heatmap and analysis
  const districtData = farmers.reduce((acc, farmer) => {
    const district = farmer.district;
    if (!acc[district]) {
      acc[district] = { 
        district, 
        farmers: 0, 
        volume: 0, 
        earnings: 0,
        lat: farmer.geo.lat,
        lng: farmer.geo.lng,
        quality: Math.random() * 5 + 3 // Mock quality score
      };
    }
    acc[district].farmers++;
    acc[district].volume += farmer.harvests.reduce((sum, h) => sum + h.kg, 0);
    acc[district].earnings += farmer.totalEarnings;
    return acc;
  }, {} as Record<string, any>);

  const districtArray = Object.values(districtData);

  // Price escalation data
  const priceEscalationData = [
    { stage: "Farmer", price: 45, volume: totalVolume, markup: 0 },
    { stage: "Collector", price: 65, volume: totalVolume * 0.95, markup: 44.4 },
    { stage: "Factory", price: 120, volume: totalVolume * 0.90, markup: 84.6 },
    { stage: "Distributor", price: 180, volume: totalVolume * 0.88, markup: 50 },
    { stage: "Retailer", price: 250, volume: totalVolume * 0.85, markup: 38.9 },
  ];

  // Plotly heatmap data
  const heatmapData = {
    z: districtArray.map(d => d.volume),
    x: districtArray.map(d => d.district),
    y: ['Volume'],
    type: 'heatmap' as const,
    colorscale: 'Greens',
    showscale: true
  };

  // Plotly 3D scatter data
  const scatter3DData = {
    x: districtArray.map(d => d.volume),
    y: districtArray.map(d => d.earnings),
    z: districtArray.map(d => d.quality),
    mode: 'markers' as const,
    type: 'scatter3d' as const,
    text: districtArray.map(d => d.district),
    marker: {
      color: districtArray.map(d => d.quality),
      colorscale: 'Viridis',
      size: 8,
      showscale: true
    }
  };

  // Sankey diagram data
  const sankeyData = {
    type: "sankey" as const,
    node: {
      pad: 15,
      thickness: 20,
      line: { color: "black", width: 0.5 },
      label: ["Farmers", "Collectors", "Factories", "Distributors", "Retailers", "Customers"],
      color: ["#22c55e", "#3b82f6", "#f59e0b", "#8b5cf6", "#ef4444", "#6b7280"]
    },
    link: {
      source: [0, 1, 2, 3, 4],
      target: [1, 2, 3, 4, 5],
      value: [totalVolume, totalVolume * 0.95, totalVolume * 0.90, totalVolume * 0.88, totalVolume * 0.85]
    }
  };

  // Time series data
  const timeSeriesData = Array.from({length: 12}, (_, i) => ({
    month: new Date(2024, i).toLocaleDateString('en-US', { month: 'short' }),
    volume: Math.floor(Math.random() * 5000 + 10000),
    price: Math.floor(Math.random() * 50 + 150),
    efficiency: Math.floor(Math.random() * 15 + 85)
  }));

  // Quality distribution
  const qualityData = [
    { grade: "Premium (A+)", count: 89, percentage: 42, color: "#22c55e" },
    { grade: "Good (A)", count: 76, percentage: 36, color: "#3b82f6" },
    { grade: "Standard (B)", count: 34, percentage: 16, color: "#f59e0b" },
    { grade: "Below Standard (C)", count: 13, percentage: 6, color: "#ef4444" },
  ];

  const COLORS = ['#22c55e', '#3b82f6', '#f59e0b', '#ef4444'];

  // Get unique products and districts for filters
  const uniqueProducts = [...new Set(batches.map(b => b.productName))];
  const uniqueDistricts = [...new Set(farmers.map(f => f.district))];

  return (
    <div className="space-y-6 p-6 bg-gradient-to-br from-background to-secondary/20 min-h-screen">
      {/* Enhanced Header with Filters */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold gradient-text">Enhanced Analytics Dashboard</h1>
            <p className="text-muted-foreground">Comprehensive Karnataka Ayurvedic Herb Traceability Analytics</p>
          </div>
          
          <Button onClick={onExportPDF} className="btn-hero">
            <Download className="w-4 h-4 mr-2" />
            Export Complete Report
          </Button>
        </div>

        {/* Advanced Filters */}
        <Card className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search batch or product..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <Select value={selectedDistrict} onValueChange={setSelectedDistrict}>
              <SelectTrigger>
                <SelectValue placeholder="Select District" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Districts</SelectItem>
                {uniqueDistricts.map((district) => (
                  <SelectItem key={district} value={district}>{district}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Select value={selectedProduct} onValueChange={setSelectedProduct}>
              <SelectTrigger>
                <SelectValue placeholder="Select Product" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Products</SelectItem>
                {uniqueProducts.map((product) => (
                  <SelectItem key={product} value={product}>{product}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Select value={selectedTimeRange} onValueChange={setSelectedTimeRange}>
              <SelectTrigger>
                <SelectValue placeholder="Time Range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Time</SelectItem>
                <SelectItem value="1m">Last Month</SelectItem>
                <SelectItem value="3m">Last 3 Months</SelectItem>
                <SelectItem value="6m">Last 6 Months</SelectItem>
                <SelectItem value="1y">Last Year</SelectItem>
              </SelectContent>
            </Select>
            
            <Button variant="outline" className="flex items-center gap-2">
              <Filter className="w-4 h-4" />
              More Filters
            </Button>
          </div>
        </Card>
      </div>

      {/* Enhanced KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card className="analytics-card">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-lg bg-primary/10">
              <Package className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Volume</p>
              <p className="text-2xl font-bold">{(totalVolume/1000).toFixed(1)}T</p>
              <p className="text-xs text-success">+12% from last month</p>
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
              <p className="text-xs text-success">+5% new farmers</p>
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
              <p className="text-xs text-warning">+8% from last month</p>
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
              <p className="text-xs text-success">+3% improvement</p>
            </div>
          </div>
        </Card>

        <Card className="analytics-card">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-lg bg-purple-500/10">
              <Calendar className="w-6 h-6 text-purple-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Active Batches</p>
              <p className="text-2xl font-bold">{filteredBatches.length}</p>
              <p className="text-xs text-muted-foreground">Current period</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Tabbed Analytics Sections */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="supply-chain">Supply Chain</TabsTrigger>
          <TabsTrigger value="quality">Quality & Compliance</TabsTrigger>
          <TabsTrigger value="geographical">Geographical</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Price Escalation Chart */}
            <Card className="analytics-card">
              <h3 className="text-lg font-semibold mb-4">Price Escalation Analysis</h3>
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
                    formatter={(value, name) => [
                      name === 'price' ? `₹${value}/kg` : `${value}kg`,
                      name === 'price' ? 'Price' : 'Volume'
                    ]}
                  />
                  <Bar dataKey="price" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card>

            {/* Quality Distribution Pie Chart */}
            <Card className="analytics-card">
              <h3 className="text-lg font-semibold mb-4">Quality Grade Distribution</h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={qualityData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ grade, percentage }) => `${percentage}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="count"
                  >
                    {qualityData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value, name, props) => [
                    `${value} batches`,
                    props.payload.grade
                  ]} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-wrap gap-2 mt-4">
                {qualityData.map((item, index) => (
                  <div key={item.grade} className="flex items-center gap-2">
                    <div 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: COLORS[index] }}
                    ></div>
                    <span className="text-xs">{item.grade}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Time Series Analysis */}
          <Card className="analytics-card">
            <h3 className="text-lg font-semibold mb-4">Monthly Trends</h3>
            <ResponsiveContainer width="100%" height={350}>
              <LineChart data={timeSeriesData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" />
                <YAxis yAxisId="left" stroke="hsl(var(--muted-foreground))" />
                <YAxis yAxisId="right" orientation="right" stroke="hsl(var(--muted-foreground))" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px"
                  }}
                />
                <Line 
                  yAxisId="left"
                  type="monotone" 
                  dataKey="volume" 
                  stroke="hsl(var(--primary))" 
                  strokeWidth={3}
                  name="Volume (kg)"
                />
                <Line 
                  yAxisId="right"
                  type="monotone" 
                  dataKey="price" 
                  stroke="hsl(var(--success))" 
                  strokeWidth={3}
                  name="Price (₹/kg)"
                />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </TabsContent>

        <TabsContent value="supply-chain" className="space-y-6">
          {/* Sankey Flow Diagram */}
          <Card className="analytics-card">
            <h3 className="text-lg font-semibold mb-4">Supply Chain Flow (Sankey Diagram)</h3>
            <div className="h-[400px]">
              <Plot
                data={[sankeyData]}
                layout={{
                  title: "Material Flow Through Supply Chain",
                  font: { color: "hsl(var(--foreground))" },
                  paper_bgcolor: "transparent",
                  plot_bgcolor: "transparent",
                  height: 400
                }}
                style={{ width: "100%", height: "100%" }}
                config={{ displayModeBar: false }}
              />
            </div>
          </Card>

          {/* 3D Scatter Analysis */}
          <Card className="analytics-card">
            <h3 className="text-lg font-semibold mb-4">District Performance Analysis (3D)</h3>
            <div className="h-[500px]">
              <Plot
                data={[scatter3DData]}
                layout={{
                  title: "Volume vs Earnings vs Quality Score by District",
                  scene: {
                    xaxis: { title: "Volume (kg)" },
                    yaxis: { title: "Earnings (₹)" },
                    zaxis: { title: "Quality Score" }
                  },
                  font: { color: "hsl(var(--foreground))" },
                  paper_bgcolor: "transparent",
                  plot_bgcolor: "transparent",
                  height: 500
                }}
                style={{ width: "100%", height: "100%" }}
                config={{ displayModeBar: true }}
              />
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="quality" className="space-y-6">
          {/* Quality Metrics Table */}
          <Card className="analytics-card">
            <h3 className="text-lg font-semibold mb-4">Quality Compliance Overview</h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left p-3">Quality Parameter</th>
                    <th className="text-left p-3">Compliance Rate</th>
                    <th className="text-left p-3">Average Score</th>
                    <th className="text-left p-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-border/50">
                    <td className="p-3">Organic Certification</td>
                    <td className="p-3">98.5%</td>
                    <td className="p-3">4.7/5</td>
                    <td className="p-3"><Badge className="status-verified">Excellent</Badge></td>
                  </tr>
                  <tr className="border-b border-border/50">
                    <td className="p-3">Heavy Metals</td>
                    <td className="p-3">96.2%</td>
                    <td className="p-3">4.5/5</td>
                    <td className="p-3"><Badge className="status-verified">Good</Badge></td>
                  </tr>
                  <tr className="border-b border-border/50">
                    <td className="p-3">Pesticide Residue</td>
                    <td className="p-3">94.1%</td>
                    <td className="p-3">4.3/5</td>
                    <td className="p-3"><Badge className="status-verified">Good</Badge></td>
                  </tr>
                  <tr className="border-b border-border/50">
                    <td className="p-3">Microbial Count</td>
                    <td className="p-3">89.7%</td>
                    <td className="p-3">4.0/5</td>
                    <td className="p-3"><Badge className="status-pending">Fair</Badge></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="geographical" className="space-y-6">
          {/* District Heatmap */}
          <Card className="analytics-card">
            <h3 className="text-lg font-semibold mb-4">District Volume Heatmap</h3>
            <div className="h-[400px]">
              <Plot
                data={[heatmapData]}
                layout={{
                  title: "Production Volume by District",
                  xaxis: { title: "Districts" },
                  yaxis: { title: "" },
                  font: { color: "hsl(var(--foreground))" },
                  paper_bgcolor: "transparent",
                  plot_bgcolor: "transparent",
                  height: 400
                }}
                style={{ width: "100%", height: "100%" }}
                config={{ displayModeBar: false }}
              />
            </div>
          </Card>

          {/* District Performance Table */}
          <Card className="analytics-card">
            <h3 className="text-lg font-semibold mb-4">District Performance Ranking</h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left p-3">Rank</th>
                    <th className="text-left p-3">District</th>
                    <th className="text-left p-3">Farmers</th>
                    <th className="text-left p-3">Volume (kg)</th>
                    <th className="text-left p-3">Avg Earnings</th>
                    <th className="text-left p-3">Quality Score</th>
                  </tr>
                </thead>
                <tbody>
                  {districtArray
                    .sort((a, b) => b.volume - a.volume)
                    .slice(0, 10)
                    .map((district, index) => (
                    <tr key={district.district} className="border-b border-border/50">
                      <td className="p-3">
                        <Badge variant={index < 3 ? "default" : "outline"}>
                          #{index + 1}
                        </Badge>
                      </td>
                      <td className="p-3 font-medium">{district.district}</td>
                      <td className="p-3">{district.farmers}</td>
                      <td className="p-3">{district.volume.toLocaleString()}</td>
                      <td className="p-3">₹{(district.earnings / district.farmers).toFixed(0)}</td>
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <span>⭐ {district.quality.toFixed(1)}</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};