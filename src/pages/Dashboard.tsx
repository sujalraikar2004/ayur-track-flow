import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, TreePine, BarChart3, FileText, Map } from "lucide-react";
import { ImprovedTraceabilityTree } from "@/components/ImprovedTraceabilityTree";
import { EnhancedAnalyticsDashboard } from "@/components/EnhancedAnalyticsDashboard";
import { EnhancedPDFCertificate } from "@/components/EnhancedPDFCertificate";
import { SimpleMap } from "@/components/SimpleMap";
import { sampleData } from "@/data/mockDataGenerator";
import type { Batch } from "@/data/types";

interface DashboardProps {
  batch: Batch;
  onBack: () => void;
}

export const Dashboard = ({ batch, onBack }: DashboardProps) => {
  const [activeTab, setActiveTab] = useState("tree");
  
  const handlePDFDownload = () => {
    console.log("PDF download initiated for batch:", batch.batchId);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-secondary/10 to-accent/10">
      {/* Header */}
      <div className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" onClick={onBack}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Products
              </Button>
              <div className="border-l border-border pl-4">
                <h1 className="text-2xl font-bold gradient-text">{batch.productName}</h1>
                <p className="text-sm text-muted-foreground">
                  Batch ID: {batch.batchId} • {batch.totalKg} kg • {batch.farmContributions.length} farmers
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                batch.status === "sold" ? "bg-success/20 text-success" :
                batch.status === "distributed" ? "bg-primary/20 text-primary" :
                batch.status === "processed" ? "bg-warning/20 text-warning" :
                "bg-muted/20 text-muted-foreground"
              }`}>
                {batch.status.toUpperCase()}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="container mx-auto px-6 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-4 mb-6">
            <TabsTrigger value="tree" className="flex items-center gap-2">
              <TreePine className="w-4 h-4" />
              3D Journey Tree
            </TabsTrigger>
            <TabsTrigger value="analytics" className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Analytics
            </TabsTrigger>
            <TabsTrigger value="map" className="flex items-center gap-2">
              <Map className="w-4 h-4" />
              Route Map
            </TabsTrigger>
            <TabsTrigger value="certificate" className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Certificate
            </TabsTrigger>
          </TabsList>

          <TabsContent value="tree" className="mt-0">
            <Card className="p-0 overflow-hidden">
              <ImprovedTraceabilityTree
                batch={batch}
                farmers={sampleData.farmers}
                collectors={sampleData.collectors}
                factories={sampleData.factories}
                distributors={sampleData.distributors}
                retailers={sampleData.retailers}
              />
            </Card>
          </TabsContent>

          <TabsContent value="analytics" className="mt-0">
            <EnhancedAnalyticsDashboard
              batches={sampleData.batches}
              farmers={sampleData.farmers}
              collectors={sampleData.collectors}
              factories={sampleData.factories}
              distributors={sampleData.distributors}
              retailers={sampleData.retailers}
              onExportPDF={handlePDFDownload}
            />
          </TabsContent>

          <TabsContent value="map" className="mt-0">
            <SimpleMap
              batch={batch}
              farmers={sampleData.farmers}
              collectors={sampleData.collectors}
              factories={sampleData.factories}
            />
          </TabsContent>

          <TabsContent value="certificate" className="mt-0">
            <div className="max-w-4xl mx-auto">
              <EnhancedPDFCertificate batch={batch} onDownload={handlePDFDownload} />
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};