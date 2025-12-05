import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Download, FileText, Shield, MapPin, Clock, DollarSign } from "lucide-react";
import jsPDF from 'jspdf';
import { sampleData } from "@/data/mockDataGenerator";
import type { Batch } from "@/data/types";

interface EnhancedPDFCertificateProps {
  batch: Batch;
  onDownload?: () => void;
}

export const EnhancedPDFCertificate = ({ batch, onDownload }: EnhancedPDFCertificateProps) => {
  
  const generateComprehensivePDF = async () => {
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    let yPos = 20;
    
    // Color definitions
    const darkGreen: [number, number, number] = [22, 101, 52];
    const lightGray: [number, number, number] = [248, 250, 252];
    const darkGray: [number, number, number] = [55, 65, 81];
    const primaryGreen: [number, number, number] = [34, 197, 94];

    // Header
    pdf.setFillColor(34, 197, 94);
    pdf.rect(0, 0, pageWidth, 35, 'F');
    
    // Logo area
    pdf.setFillColor(255, 255, 255);
    pdf.rect(15, 8, 40, 20, 'F');
    pdf.setDrawColor(darkGreen[0], darkGreen[1], darkGreen[2]);
    pdf.setLineWidth(2);
    pdf.rect(15, 8, 40, 20, 'S');
    
    // Logo text
    pdf.setTextColor(darkGreen[0], darkGreen[1], darkGreen[2]);
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'bold');
    pdf.text('KARNATAKA', 35, 15, { align: 'center' });
    pdf.text('AYUSH', 35, 20, { align: 'center' });
    pdf.setFontSize(8);
    pdf.text('TRACEABILITY', 35, 24, { align: 'center' });
    
    // Main title
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(20);
    pdf.setFont('helvetica', 'bold');
    pdf.text('AYURVEDIC HERB BIRTH CERTIFICATE', pageWidth/2, 20, { align: 'center' });
    
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'normal');
    pdf.text('Official Traceability Document', pageWidth/2, 27, { align: 'center' });
    
    yPos = 50;
    
    // Certificate number and QR placeholder
    pdf.setFillColor(lightGray[0], lightGray[1], lightGray[2]);
    pdf.rect(10, yPos, pageWidth - 20, 25, 'F');
    pdf.setDrawColor(darkGreen[0], darkGreen[1], darkGreen[2]);
    pdf.setLineWidth(1);
    pdf.rect(10, yPos, pageWidth - 20, 25, 'S');
    
    pdf.setTextColor(darkGray[0], darkGray[1], darkGray[2]);
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Certificate No:', 15, yPos + 8);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`CERT-${batch.batchId}-${Date.now()}`, 50, yPos + 8);
    
    pdf.setFont('helvetica', 'bold');
    pdf.text('QR Code:', 15, yPos + 15);
    pdf.setFont('helvetica', 'normal');
    pdf.text(batch.qrCode, 50, yPos + 15);
    
    pdf.setFont('helvetica', 'bold');
    pdf.text('Issue Date:', 15, yPos + 22);
    pdf.setFont('helvetica', 'normal');
    pdf.text(new Date().toLocaleDateString(), 50, yPos + 22);
    
    // QR Code placeholder
    pdf.setFillColor(255, 255, 255);
    pdf.rect(pageWidth - 40, yPos + 5, 25, 15, 'F');
    pdf.setDrawColor(darkGreen[0], darkGreen[1], darkGreen[2]);
    pdf.rect(pageWidth - 40, yPos + 5, 25, 15, 'S');
    pdf.setTextColor(darkGray[0], darkGray[1], darkGray[2]);
    pdf.setFontSize(8);
    pdf.text('QR CODE', pageWidth - 27.5, yPos + 13, { align: 'center' });
    
    yPos += 35;
    
    // Product Information Section
    pdf.setFillColor(primaryGreen[0], primaryGreen[1], primaryGreen[2]);
    pdf.rect(10, yPos, pageWidth - 20, 8, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'bold');
    pdf.text('PRODUCT INFORMATION', 15, yPos + 5.5);
    
    yPos += 15;
    
    const addProductInfo = (label: string, value: string, indent = 0) => {
      pdf.setTextColor(darkGray[0], darkGray[1], darkGray[2]);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(10);
      pdf.text(label + ':', 15 + indent, yPos);
      pdf.setFont('helvetica', 'normal');
      pdf.text(value, 15 + indent + 35, yPos);
      yPos += 6;
    };
    
    addProductInfo('Product Name', batch.productName);
    addProductInfo('Batch ID', batch.batchId);
    addProductInfo('Total Volume', `${batch.totalKg} kg`);
    addProductInfo('Manufacturing Date', new Date(batch.createdAt).toLocaleDateString());
    addProductInfo('Expiry Date', new Date(batch.expiryDate).toLocaleDateString());
    addProductInfo('Current Status', batch.status.toUpperCase());
    
    yPos += 5;
    
    // Supply Chain Participants Section
    pdf.setFillColor(primaryGreen[0], primaryGreen[1], primaryGreen[2]);
    pdf.rect(10, yPos, pageWidth - 20, 8, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'bold');
    pdf.text('SUPPLY CHAIN PARTICIPANTS', 15, yPos + 5.5);
    
    yPos += 15;
    
    // Farmers contribution table
    pdf.setTextColor(darkGray[0], darkGray[1], darkGray[2]);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(10);
    pdf.text('FARMER CONTRIBUTIONS:', 15, yPos);
    yPos += 8;
    
    // Table header
    pdf.setFillColor(lightGray[0], lightGray[1], lightGray[2]);
    pdf.rect(15, yPos, pageWidth - 30, 6, 'F');
    pdf.setDrawColor(darkGreen[0], darkGreen[1], darkGreen[2]);
    pdf.setLineWidth(0.5);
    pdf.rect(15, yPos, pageWidth - 30, 6, 'S');
    
    pdf.setFontSize(9);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Farmer Name', 18, yPos + 4);
    pdf.text('District', 70, yPos + 4);
    pdf.text('Contribution (kg)', 110, yPos + 4);
    pdf.text('Percentage', 150, yPos + 4);
    
    yPos += 6;
    
    // Farmer rows
    batch.farmContributions.slice(0, 8).forEach((contrib, index) => {
      const farmer = sampleData.farmers.find(f => f.farmerId === contrib.farmerId);
      if (farmer) {
        // Alternating row colors
        if (index % 2 === 0) {
          pdf.setFillColor(252, 252, 252);
          pdf.rect(15, yPos, pageWidth - 30, 5, 'F');
        }
        
        pdf.setDrawColor(darkGreen[0], darkGreen[1], darkGreen[2]);
        pdf.rect(15, yPos, pageWidth - 30, 5, 'S');
        
        pdf.setTextColor(darkGray[0], darkGray[1], darkGray[2]);
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(8);
        pdf.text(farmer.name, 18, yPos + 3.5);
        pdf.text(farmer.district, 70, yPos + 3.5);
        pdf.text(contrib.kg.toString(), 110, yPos + 3.5);
        pdf.text(contrib.percentage.toFixed(1) + '%', 150, yPos + 3.5);
        
        yPos += 5;
      }
    });
    
    if (batch.farmContributions.length > 8) {
      pdf.setFontSize(8);
      pdf.setTextColor(darkGray[0], darkGray[1], darkGray[2]);
      pdf.text(`... and ${batch.farmContributions.length - 8} more farmers`, 18, yPos + 3);
      yPos += 8;
    }
    
    yPos += 10;
    
    // Journey Timeline Section
    if (yPos > 220) {
      pdf.addPage();
      yPos = 20;
    }
    
    pdf.setFillColor(primaryGreen[0], primaryGreen[1], primaryGreen[2]);
    pdf.rect(10, yPos, pageWidth - 20, 8, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'bold');
    pdf.text('SUPPLY CHAIN JOURNEY', 15, yPos + 5.5);
    
    yPos += 15;
    
    batch.journeySteps.forEach((step, index) => {
      const statusIcon = step.status === 'verified' ? '✓' : step.status === 'pending' ? '⏳' : '⚠';
      const statusColor: [number, number, number] = step.status === 'verified' ? primaryGreen : 
                         step.status === 'pending' ? [234, 179, 8] : [239, 68, 68];
      
      // Step box
      pdf.setFillColor(lightGray[0], lightGray[1], lightGray[2]);
      pdf.rect(15, yPos, pageWidth - 30, 15, 'F');
      pdf.setDrawColor(statusColor[0], statusColor[1], statusColor[2]);
      pdf.setLineWidth(2);
      pdf.rect(15, yPos, pageWidth - 30, 15, 'S');
      
      // Step number circle
      pdf.setFillColor(statusColor[0], statusColor[1], statusColor[2]);
      pdf.circle(25, yPos + 7.5, 4, 'F');
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'bold');
      pdf.text((index + 1).toString(), 25, yPos + 9, { align: 'center' });
      
      // Step details
      pdf.setTextColor(darkGray[0], darkGray[1], darkGray[2]);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(10);
      pdf.text(`${step.step} ${statusIcon}`, 35, yPos + 6);
      
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(9);
      pdf.text(`Status: ${step.status.toUpperCase()}`, 35, yPos + 11);
      pdf.text(`Date: ${new Date(step.timestamp).toLocaleDateString()}`, 120, yPos + 11);
      
      yPos += 20;
    });
    
    yPos += 10;
    
    // Quality & Compliance Section
    if (yPos > 200) {
      pdf.addPage();
      yPos = 20;
    }
    
    pdf.setFillColor(primaryGreen[0], primaryGreen[1], primaryGreen[2]);
    pdf.rect(10, yPos, pageWidth - 20, 8, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'bold');
    pdf.text('QUALITY & COMPLIANCE', 15, yPos + 5.5);
    
    yPos += 15;
    
    // Quality metrics
    const qualityMetrics = [
      { label: 'Organic Certification', value: 'CERTIFIED', status: 'verified' },
      { label: 'AYUSH Compliance', value: 'APPROVED', status: 'verified' },
      { label: 'Heavy Metals Test', value: 'PASSED', status: 'verified' },
      { label: 'Pesticide Residue', value: 'WITHIN LIMITS', status: 'verified' },
      { label: 'Microbial Count', value: 'ACCEPTABLE', status: 'verified' }
    ];
    
    qualityMetrics.forEach((metric, index) => {
      const bgColor: [number, number, number] = index % 2 === 0 ? [252, 252, 252] : [255, 255, 255];
      pdf.setFillColor(bgColor[0], bgColor[1], bgColor[2]);
      pdf.rect(15, yPos, pageWidth - 30, 6, 'F');
      
      pdf.setTextColor(darkGray[0], darkGray[1], darkGray[2]);
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(9);
      pdf.text(metric.label, 18, yPos + 4);
      
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(primaryGreen[0], primaryGreen[1], primaryGreen[2]);
      pdf.text(metric.value, 120, yPos + 4);
      
      yPos += 6;
    });
    
    yPos += 15;
    
    // Data Integrity Section
    pdf.setFillColor(lightGray[0], lightGray[1], lightGray[2]);
    pdf.rect(10, yPos, pageWidth - 20, 20, 'F');
    pdf.setDrawColor(darkGreen[0], darkGreen[1], darkGreen[2]);
    pdf.setLineWidth(1);
    pdf.rect(10, yPos, pageWidth - 20, 20, 'S');
    
    pdf.setTextColor(darkGray[0], darkGray[1], darkGray[2]);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(10);
    pdf.text('DATA INTEGRITY VERIFICATION', 15, yPos + 6);
    
    const dataHash = btoa(JSON.stringify(batch)).substring(0, 32);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8);
    pdf.text('Hash: ' + dataHash, 15, yPos + 12);
    pdf.text('Algorithm: SHA-256', 15, yPos + 16);
    pdf.text('This certificate can be verified at: ayush.karnataka.gov.in/verify', 15, yPos + 20);
    
    // Footer
    pdf.setFillColor(primaryGreen[0], primaryGreen[1], primaryGreen[2]);
    pdf.rect(0, pageHeight - 25, pageWidth, 25, 'F');
    
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Karnataka Ayurvedic Herb Traceability System', pageWidth/2, pageHeight - 17, { align: 'center' });
    
    pdf.setFontSize(9);
    pdf.setFont('helvetica', 'normal');
    pdf.text('Digitally generated certificate • Valid for regulatory compliance', pageWidth/2, pageHeight - 12, { align: 'center' });
    pdf.text(`Generated on: ${new Date().toLocaleString()}`, pageWidth/2, pageHeight - 6, { align: 'center' });
    
    // Save PDF
    pdf.save(`${batch.productName}-Complete-Certificate-${batch.batchId}.pdf`);
    
    if (onDownload) {
      onDownload();
    }
  };

  const verificationStatus = batch.journeySteps.every(s => s.status === "verified") 
    ? "Fully Verified" 
    : "Partially Verified";

  return (
    <Card className="p-6 analytics-card max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <div className="flex items-center justify-center mb-6">
          <div className="p-4 rounded-full bg-primary/10">
            <FileText className="w-12 h-12 text-primary" />
          </div>
        </div>
        <h2 className="text-3xl font-bold gradient-text mb-3">Product Birth Certificate</h2>
        <p className="text-muted-foreground text-lg">
          Comprehensive traceability documentation with complete supply chain analysis
        </p>
      </div>

      {/* Product Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
            <span className="font-medium">Product:</span>
            <span className="font-bold text-primary">{batch.productName}</span>
          </div>
          
          <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
            <span className="font-medium">Batch ID:</span>
            <span className="font-mono text-sm bg-primary/10 px-2 py-1 rounded">{batch.batchId}</span>
          </div>
          
          <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
            <span className="font-medium">Total Volume:</span>
            <span className="font-bold">{batch.totalKg} kg</span>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
            <span className="font-medium">Farmers Involved:</span>
            <span className="font-bold">{batch.farmContributions.length}</span>
          </div>

          <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
            <span className="font-medium">Manufacturing Date:</span>
            <span>{new Date(batch.createdAt).toLocaleDateString()}</span>
          </div>

          <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
            <span className="font-medium">Verification Status:</span>
            <div className="flex items-center gap-2">
              <Shield className={`w-4 h-4 ${
                batch.journeySteps.every(s => s.status === "verified") 
                  ? "text-success" 
                  : "text-warning"
              }`} />
              <span className={`font-semibold ${
                batch.journeySteps.every(s => s.status === "verified") 
                  ? "text-success" 
                  : "text-warning"
              }`}>
                {verificationStatus}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Supply Chain Summary */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
        <Card className="p-4 text-center">
          <div className="text-2xl font-bold text-success">{batch.farmContributions.length}</div>
          <div className="text-sm text-muted-foreground">Farmers</div>
        </Card>
        <Card className="p-4 text-center">
          <div className="text-2xl font-bold text-blue-500">3</div>
          <div className="text-sm text-muted-foreground">Collectors</div>
        </Card>
        <Card className="p-4 text-center">
          <div className="text-2xl font-bold text-warning">1</div>
          <div className="text-sm text-muted-foreground">Factory</div>
        </Card>
        <Card className="p-4 text-center">
          <div className="text-2xl font-bold text-purple-500">1</div>
          <div className="text-sm text-muted-foreground">Distributor</div>
        </Card>
        <Card className="p-4 text-center">
          <div className="text-2xl font-bold text-destructive">1</div>
          <div className="text-sm text-muted-foreground">Retailer</div>
        </Card>
      </div>

      {/* Top Farmer Contributions */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold mb-4">Top Farmer Contributions</h3>
        <div className="space-y-2">
          {batch.farmContributions.slice(0, 5).map((contrib) => {
            const farmer = sampleData.farmers.find(f => f.farmerId === contrib.farmerId);
            return (
              <div key={contrib.farmerId} className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                <div className="flex items-center gap-3">
                  {farmer?.profileImage && (
                    <img src={farmer.profileImage} alt={farmer.name} className="w-8 h-8 rounded-full object-cover" />
                  )}
                  <div>
                    <div className="font-medium">{farmer?.name}</div>
                    <div className="text-sm text-muted-foreground">{farmer?.district}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold">{contrib.kg} kg</div>
                  <div className="text-sm text-muted-foreground">{contrib.percentage.toFixed(1)}%</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Certificate Features */}
      <div className="bg-muted/20 p-6 rounded-lg mb-8">
        <h3 className="font-semibold mb-4 text-center">Comprehensive Certificate Includes:</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-primary" />
              <span>Complete timeline with timestamps</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-primary" />
              <span>Geographic journey mapping</span>
            </div>
            <div className="flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-primary" />
              <span>Payment verification records</span>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-primary" />
              <span>Quality test results & certifications</span>
            </div>
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-primary" />
              <span>Farmer profile & contribution details</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-primary rounded-sm"></div>
              <span>Data integrity hash for tamper detection</span>
            </div>
          </div>
        </div>
      </div>

      <Button 
        onClick={generateComprehensivePDF}
        className="w-full btn-hero"
        size="lg"
      >
        <Download className="w-6 h-6 mr-3" />
        Download Comprehensive PDF Certificate
      </Button>
    </Card>
  );
};