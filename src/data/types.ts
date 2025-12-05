// Core data types for the traceability system

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface PaymentRecord {
  paymentId: string;
  fromId: string;
  toId: string;
  amount: number;
  method: "UPI" | "bank" | "cash";
  txnId?: string;
  proofUrl?: string;
  verified: boolean;
  verifiedBy?: string;
  timestamp: string;
}

export interface QualityTest {
  testId: string;
  batchId: string;
  testType: "moisture" | "purity" | "pesticide" | "heavy_metals" | "microbial";
  result: "pass" | "fail" | "pending";
  value: number;
  unit: string;
  testDate: string;
  labId: string;
  certificateUrl?: string;
}

export interface Farmer {
  farmerId: string;
  name: string;
  district: string;
  state: string;
  geo: Coordinates;
  phone: string;
  certifications: string[];
  farmSize: number; // in acres
  harvests: {
    batchId: string;
    kg: number;
    pricePerKg: number;
    harvestDate: string;
    paymentStatus: "paid" | "pending" | "partial";
  }[];
  totalEarnings: number;
  rating: number;
  profileImage?: string;
  description?: string;
  contactInfo?: {
    phone: string;
    whatsapp?: string;
  };
}

export interface Collector {
  collectorId: string;
  name: string;
  district: string;
  phone: string;
  geo: Coordinates;
  licenseNumber: string;
  vehicleNumber: string;
  collections: {
    batchId: string;
    farmerId: string;
    kg: number;
    purchasePrice: number;
    transportCost: number;
    timestamp: string;
    qualityGrade: "A" | "B" | "C";
  }[];
  totalVolume: number;
  averageGrade: string;
  profileImage?: string;
  description?: string;
  contactInfo?: {
    phone: string;
    email?: string;
  };
}

export interface Factory {
  factoryId: string;
  name: string;
  district: string;
  geo: Coordinates;
  licenseNumber: string;
  capacity: number; // kg per day
  processes: {
    batchId: string;
    inputKg: number;
    outputKg: number;
    processSteps: string[];
    manufacturingCost: number;
    processDate: string;
    qualityScore: number;
    labReportUrl?: string;
  }[];
  certifications: string[];
  efficiency: number; // percentage
  facilityImage?: string;
  description?: string;
  establishedYear?: number;
  employeeCount?: number;
}

export interface Distributor {
  distributorId: string;
  name: string;
  region: string[];
  geo: Coordinates;
  warehouseCapacity: number;
  distributions: {
    batchId: string;
    factoryId: string;
    retailerId: string;
    kg: number;
    shippingCost: number;
    route: Coordinates[];
    dispatchDate: string;
    deliveryDate: string;
    temperature: number[];
  }[];
  deliveryEfficiency: number;
}

export interface Retailer {
  retailerId: string;
  name: string;
  type: "pharmacy" | "clinic" | "store" | "online";
  district: string;
  geo: Coordinates;
  license: string;
  inventory: {
    batchId: string;
    currentStock: number;
    mrp: number;
    receivedDate: string;
    expiryDate: string;
  }[];
  sales: {
    batchId: string;
    customerId: string;
    kg: number;
    amount: number;
    saleDate: string;
  }[];
  rating: number;
}

export interface Customer {
  customerId: string;
  name?: string;
  phone?: string;
  location: string;
  purchases: {
    batchId: string;
    retailerId: string;
    kg: number;
    amount: number;
    purchaseDate: string;
    feedback?: {
      rating: number;
      comment: string;
    };
  }[];
}

export interface Batch {
  batchId: string;
  productId: string;
  productName: string;
  createdAt: string;
  totalKg: number;
  currentKg: number;
  status: "harvested" | "collected" | "processed" | "distributed" | "sold";
  farmContributions: {
    farmerId: string;
    kg: number;
    percentage: number;
  }[];
  qrCode: string;
  expiryDate: string;
  certifications: string[];
  journeySteps: {
    step: string;
    entityId: string;
    timestamp: string;
    location: Coordinates;
    status: "verified" | "pending" | "flagged";
  }[];
}

export interface Product {
  productId: string;
  name: string;
  scientificName: string;
  category: "herb" | "oil" | "powder" | "extract";
  description: string;
  benefits: string[];
  dosage: string;
  imageUrl: string;
  priceRange: {
    min: number;
    max: number;
  };
}

export interface TraceabilityEvent {
  eventId: string;
  batchId: string;
  eventType: "harvest" | "collection" | "processing" | "distribution" | "sale";
  entityId: string;
  timestamp: string;
  location: Coordinates;
  metadata: Record<string, any>;
  verificationStatus: "verified" | "pending" | "flagged";
}

// Analytics interfaces
export interface DistrictAnalytics {
  district: string;
  totalFarmers: number;
  totalVolume: number;
  averagePrice: number;
  qualityScore: number;
  geo: Coordinates;
}

export interface PriceEscalation {
  stage: string;
  price: number;
  percentage: number;
  volume: number;
}

export interface QualityDistribution {
  grade: string;
  count: number;
  percentage: number;
}

export interface TimeSeriesData {
  date: string;
  value: number;
  label: string;
}