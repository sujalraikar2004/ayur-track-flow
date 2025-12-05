import { useState } from "react";
import { ProductCard } from "@/components/ProductCard";
import { Dashboard } from "./Dashboard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Leaf, ShieldCheck, TrendingUp, Users, BarChart3, Database, Sparkles } from "lucide-react";
import { sampleData } from "@/data/mockDataGenerator";
import type { Batch } from "@/data/types";

const Index = () => {
  const [selectedBatch, setSelectedBatch] = useState<Batch | null>(null);
  const [showDashboard, setShowDashboard] = useState(false);

  const handleProductScan = (productId: string) => {
    // Find a batch for this product
    const batch = sampleData.batches.find(b => b.productId === productId);
    if (batch) {
      setSelectedBatch(batch);
      setShowDashboard(true);
    }
  };

  const handleBack = () => {
    setShowDashboard(false);
    setSelectedBatch(null);
  };

  if (showDashboard && selectedBatch) {
    return <Dashboard batch={selectedBatch} onBack={handleBack} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-secondary/10 to-accent/10">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-hero opacity-90"></div>
        <div className="relative container mx-auto px-6 py-20">
          <div className="max-w-4xl mx-auto text-center">
            <div className="flex items-center justify-center mb-6">
              <div className="p-4 rounded-full bg-white/10 backdrop-blur-sm">
                <Leaf className="w-12 h-12 text-white" />
              </div>
            </div>
            
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">
              Ayurvedic Herb
              <br />
              <span className="gradient-text bg-gradient-to-r from-white to-primary-glow bg-clip-text text-transparent">
                Traceability System
              </span>
            </h1>
            
            <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
              Complete farm-to-shelf provenance for Ayurvedic herbs across Karnataka. 
              Scan any product to explore its complete journey with 3D visualization and detailed analytics.
            </p>
            
            <div className="flex flex-wrap items-center justify-center gap-4 mb-12">
              <Badge className="bg-white/20 text-white border-white/30 px-4 py-2">
                <ShieldCheck className="w-4 h-4 mr-2" />
                {sampleData.summary.verificationRate.toFixed(1)}% Verified
              </Badge>
              <Badge className="bg-white/20 text-white border-white/30 px-4 py-2">
                <Users className="w-4 h-4 mr-2" />
                {sampleData.summary.totalFarmers}+ Farmers
              </Badge>
              <Badge className="bg-white/20 text-white border-white/30 px-4 py-2">
                <TrendingUp className="w-4 h-4 mr-2" />
                ₹{(sampleData.summary.totalValue/100000).toFixed(1)}L+ Transacted
              </Badge>
            </div>

            <Button size="lg" className="btn-hero text-lg px-8 py-6">
              <Sparkles className="w-5 h-5 mr-2" />
              Explore Product Journey
            </Button>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="container mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          <Card className="analytics-card text-center">
            <div className="p-8">
              <div className="p-4 rounded-full bg-primary/10 w-fit mx-auto mb-4">
                <BarChart3 className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-bold mb-3">3D Analytics</h3>
              <p className="text-muted-foreground">
                Interactive 3D tree visualization showing complete supply chain from farmer to customer
              </p>
            </div>
          </Card>

          <Card className="analytics-card text-center">
            <div className="p-8">
              <div className="p-4 rounded-full bg-success/10 w-fit mx-auto mb-4">
                <ShieldCheck className="w-8 h-8 text-success" />
              </div>
              <h3 className="text-xl font-bold mb-3">Full Traceability</h3>
              <p className="text-muted-foreground">
                Complete provenance from farm to shelf with payment verification and quality testing
              </p>
            </div>
          </Card>

          <Card className="analytics-card text-center">
            <div className="p-8">
              <div className="p-4 rounded-full bg-warning/10 w-fit mx-auto mb-4">
                <Database className="w-8 h-8 text-warning" />
              </div>
              <h3 className="text-xl font-bold mb-3">PDF Certificates</h3>
              <p className="text-muted-foreground">
                Downloadable birth certificates with embedded analytics and tamper-proof data hashes
              </p>
            </div>
          </Card>
        </div>

        {/* Product Showcase */}
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold gradient-text mb-4">
            Scan Any Product QR Code
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Click on any product below to simulate scanning its QR code and explore 
            the complete traceability journey with our interactive dashboard.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {sampleData.products.map((product) => (
            <ProductCard
              key={product.productId}
              product={product}
              onScanQR={handleProductScan}
            />
          ))}
        </div>
      </div>

      {/* Stats Section */}
      <div className="bg-muted/30 py-16">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-3xl font-bold text-primary mb-2">
                {sampleData.summary.totalBatches}
              </div>
              <div className="text-muted-foreground">Product Batches</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-success mb-2">
                {(sampleData.summary.totalVolume/1000).toFixed(1)}T
              </div>
              <div className="text-muted-foreground">Total Volume</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-warning mb-2">
                {sampleData.farmers.length}
              </div>
              <div className="text-muted-foreground">Active Farmers</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-accent-foreground mb-2">
                20+
              </div>
              <div className="text-muted-foreground">Districts Covered</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
