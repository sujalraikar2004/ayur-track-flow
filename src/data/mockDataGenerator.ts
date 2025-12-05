import type { 
  Farmer, Collector, Factory, Distributor, Retailer, Customer, 
  Batch, Product, QualityTest, PaymentRecord, TraceabilityEvent,
  Coordinates
} from './types';

// Helper function to generate random phone numbers
const generatePhoneNumber = (): string => {
  return `+91 ${Math.floor(Math.random() * 9) + 1}${Math.floor(Math.random() * 900000000 + 100000000)}`;
};

// Karnataka districts with coordinates
const karnatakaDistricts = [
  { name: "Bengaluru Urban", lat: 12.9716, lng: 77.5946 },
  { name: "Bengaluru Rural", lat: 13.2846, lng: 77.6947 },
  { name: "Mysuru", lat: 12.2958, lng: 76.6394 },
  { name: "Mandya", lat: 12.5214, lng: 76.8956 },
  { name: "Hassan", lat: 13.0072, lng: 76.0962 },
  { name: "Tumkur", lat: 13.3379, lng: 77.1025 },
  { name: "Chikmagalur", lat: 13.3161, lng: 75.7720 },
  { name: "Kodagu", lat: 12.3375, lng: 75.8069 },
  { name: "Dakshina Kannada", lat: 12.9141, lng: 74.8560 },
  { name: "Udupi", lat: 13.3409, lng: 74.7421 },
  { name: "Uttara Kannada", lat: 14.7937, lng: 74.6869 },
  { name: "Shimoga", lat: 13.9299, lng: 75.5681 },
  { name: "Davangere", lat: 14.4673, lng: 75.9218 },
  { name: "Chitradurga", lat: 14.2251, lng: 76.3958 },
  { name: "Ballari", lat: 15.1394, lng: 76.9214 },
  { name: "Belagavi", lat: 15.8497, lng: 74.4977 },
  { name: "Dharwad", lat: 15.4589, lng: 75.0078 },
  { name: "Gadag", lat: 15.4318, lng: 75.6306 },
  { name: "Haveri", lat: 14.7951, lng: 75.4065 },
  { name: "Bagalkot", lat: 16.1875, lng: 75.6972 },
  { name: "Vijayapura", lat: 16.8280, lng: 75.7100 },
  { name: "Bidar", lat: 17.9104, lng: 77.5199 },
  { name: "Kalaburagi", lat: 17.3297, lng: 76.8343 },
  { name: "Yadgir", lat: 16.7700, lng: 77.1368 },
  { name: "Raichur", lat: 16.2076, lng: 77.3463 },
  { name: "Koppal", lat: 15.3512, lng: 76.1548 },
  { name: "Chikkaballapur", lat: 13.4355, lng: 77.7315 },
  { name: "Kolar", lat: 13.1378, lng: 78.1294 },
  { name: "Ramanagara", lat: 12.7172, lng: 77.2786 }
];

// Sample farmer names
const farmerNames = [
  "Ramesh Kumar", "Suresh Gowda", "Manjunath", "Venkatesh", "Nagaraj",
  "Rajesh Reddy", "Prakash", "Mahesh", "Dinesh Kumar", "Gangadhar",
  "Ravi Kumar", "Srinivas", "Jagadeesh", "Mohan", "Krishna Murthy",
  "Basavaraj", "Shivaraj", "Mallikarjun", "Chandrashekhar", "Yogesh"
];

// Sample collector names  
const collectorNames = [
  "Karnataka Herb Collectors Pvt Ltd", "Green Valley Collectors", "Ayur Harvest Co",
  "Mysore Herb Traders", "Bangalore Organics", "Coastal Collectors",
  "Western Ghats Harvesters", "Rural Connect Logistics", "Farm Fresh Collectors"
];

const ayurvedicHerbs = [
  {
    productId: "HERB-ASW-001",
    name: "Ashwagandha",
    scientificName: "Withania somnifera",
    category: "herb" as const,
    description: "Adaptogenic herb known for stress relief and vitality enhancement",
    benefits: ["Stress relief", "Energy boost", "Immune support", "Sleep quality"],
    dosage: "300-500mg twice daily",
    imageUrl: "https://picsum.photos/seed/ashwagandha/400/300",
    priceRange: { min: 200, max: 800 }
  },
  {
    productId: "HERB-TUL-002", 
    name: "Tulsi",
    scientificName: "Ocimum tenuiflorum",
    category: "herb" as const,
    description: "Holy Basil - sacred herb with respiratory and immunity benefits",
    benefits: ["Respiratory health", "Immunity", "Stress relief", "Antioxidant"],
    dosage: "2-3 leaves daily or 250mg capsule",
    imageUrl: "https://picsum.photos/seed/tulsi/400/300",
    priceRange: { min: 150, max: 600 }
  },
  {
    productId: "HERB-BRM-003",
    name: "Brahmi",
    scientificName: "Bacopa monnieri", 
    category: "herb" as const,
    description: "Brain tonic herb for memory and cognitive enhancement",
    benefits: ["Memory enhancement", "Cognitive function", "Anxiety relief", "Brain health"],
    dosage: "300mg daily",
    imageUrl: "https://picsum.photos/seed/brahmi/400/300",
    priceRange: { min: 250, max: 900 }
  }
];

// Helper functions
const randomFromArray = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const randomInt = (min: number, max: number): number => Math.floor(Math.random() * (max - min + 1)) + min;
const randomFloat = (min: number, max: number): number => Math.random() * (max - min) + min;
const generateId = (prefix: string): string => `${prefix}${String(Date.now() + Math.random()).slice(-8)}`;

const generateCoordinates = (district: typeof karnatakaDistricts[0], radiusKm: number = 50): Coordinates => ({
  lat: district.lat + (Math.random() - 0.5) * (radiusKm / 111),
  lng: district.lng + (Math.random() - 0.5) * (radiusKm / 111)
});

const certifications = ["Organic", "FairTrade", "AYUSH Certified", "ISO 9001", "Good Manufacturing Practice"];

class MockDataGenerator {
  farmers: Farmer[] = [];
  collectors: Collector[] = [];
  factories: Factory[] = [];
  distributors: Distributor[] = [];
  retailers: Retailer[] = [];
  customers: Customer[] = [];
  batches: Batch[] = [];
  products: Product[] = [];
  paymentRecords: PaymentRecord[] = [];
  qualityTests: QualityTest[] = [];

  generateFarmers(count: number = 200) {
    for (let i = 0; i < count; i++) {
      const district = randomFromArray(karnatakaDistricts);
      const farmer: Farmer = {
        farmerId: `F${String(i + 1).padStart(3, '0')}`,
        name: farmerNames[i % farmerNames.length] + ` ${i + 1}`,
        district: district.name,
        state: "Karnataka",
        phone: generatePhoneNumber(),
        geo: {
          lat: district.lat + (Math.random() - 0.5) * 0.1,
          lng: district.lng + (Math.random() - 0.5) * 0.1
        },
        certifications: certifications.filter(() => Math.random() > 0.7),
        farmSize: Math.random() * 10 + 0.5,
        harvests: [],
        totalEarnings: 0,
        rating: Math.random() * 2 + 3,
        profileImage: `https://api.dicebear.com/7.x/avataaars/svg?seed=farmer${i}&backgroundColor=b6e3f4,c0aede,d1d4f9`,
        description: `Experienced farmer specializing in Ashwagandha cultivation with ${Math.floor(Math.random() * 20 + 5)} years of experience in organic farming practices.`,
        contactInfo: {
          phone: generatePhoneNumber(),
          whatsapp: Math.random() > 0.5 ? generatePhoneNumber() : undefined
        }
      };
      this.farmers.push(farmer);
    }
  }

  generateCollectors(count: number = 30) {
    for (let i = 0; i < count; i++) {
      const district = randomFromArray(karnatakaDistricts);
      const collector: Collector = {
        collectorId: `C${String(i + 1).padStart(3, '0')}`,
        name: collectorNames[i % collectorNames.length],
        district: district.name,
        phone: generatePhoneNumber(),
        geo: {
          lat: district.lat + (Math.random() - 0.5) * 0.05,
          lng: district.lng + (Math.random() - 0.5) * 0.05
        },
        licenseNumber: `KAR-COLL-${Math.floor(Math.random() * 90000 + 10000)}`,
        vehicleNumber: `KA ${Math.floor(Math.random() * 99) + 1} ${String.fromCharCode(65 + Math.floor(Math.random() * 26))}${String.fromCharCode(65 + Math.floor(Math.random() * 26))} ${Math.floor(Math.random() * 9000 + 1000)}`,
        collections: [],
        totalVolume: 0,
        averageGrade: "A",
        profileImage: `https://api.dicebear.com/7.x/avataaars/svg?seed=collector${i}&backgroundColor=fecaca,fed7aa,fde68a`,
        description: `Licensed herb collector serving ${district.name} region with focus on quality preservation and timely collection from farming communities.`,
        contactInfo: {
          phone: generatePhoneNumber(),
          email: `collector${i + 1}@karnataka-herbs.com`
        }
      };
      this.collectors.push(collector);
    }
  }

  generateFactories(count: number = 8) {
    const factoryNames = [
      "Karnataka Ayurveda Processing Unit", "Mysore Herb Industries", "Bangalore Bio Processing",
      "Himalaya Manufacturing", "Organic Wellness Factory", "Ayur Naturals Processing",
      "Green Valley Industries", "Vedic Processing Unit"
    ];

    for (let i = 0; i < count; i++) {
      const district = randomFromArray(karnatakaDistricts);
      const factory: Factory = {
        factoryId: `FAC${String(i + 1).padStart(3, '0')}`,
        name: factoryNames[i % factoryNames.length],
        district: district.name,
        geo: generateCoordinates(district, 20),
        licenseNumber: `KAR-FAC-${Math.floor(Math.random() * 90000 + 10000)}`,
        capacity: randomInt(500, 2000),
        processes: [],
        certifications: certifications.filter(() => Math.random() > 0.5),
        efficiency: randomFloat(85, 98),
        facilityImage: `https://picsum.photos/seed/factory${i}/400/300`,
        description: `State-of-the-art Ayurvedic herb processing facility with modern equipment and traditional methods.`,
        establishedYear: randomInt(1990, 2020),
        employeeCount: randomInt(50, 200)
      };
      this.factories.push(factory);
    }
  }

  generateDistributors(count: number = 10) {
    for (let i = 0; i < count; i++) {
      const distributor: Distributor = {
        distributorId: `D${String(i + 1).padStart(3, '0')}`,
        name: `Karnataka Ayurveda Distributor ${i + 1}`,
        region: [randomFromArray(karnatakaDistricts).name, randomFromArray(karnatakaDistricts).name],
        geo: randomFromArray(karnatakaDistricts),
        warehouseCapacity: randomInt(10000, 50000),
        distributions: [],
        deliveryEfficiency: randomFloat(90, 99)
      };
      this.distributors.push(distributor);
    }
  }

  generateRetailers(count: number = 100) {
    const retailerTypes: ("clinic" | "online" | "pharmacy" | "store")[] = ["pharmacy", "clinic", "store", "online"];
    
    for (let i = 0; i < count; i++) {
      const district = randomFromArray(karnatakaDistricts);
      const retailer: Retailer = {
        retailerId: `R${String(i + 1).padStart(3, '0')}`,
        name: `${district.name} Ayurveda ${randomFromArray(["Pharmacy", "Clinic", "Store", "Center"])}`,
        type: randomFromArray(retailerTypes),
        district: district.name,
        geo: generateCoordinates(district, 15),
        license: `KAR-RET-${Math.floor(Math.random() * 90000 + 10000)}`,
        inventory: [],
        sales: [],
        rating: randomFloat(3.5, 5.0)
      };
      this.retailers.push(retailer);
    }
  }

  generateBatches(count: number = 50) {
    for (let i = 0; i < count; i++) {
      const product = randomFromArray(ayurvedicHerbs);
      const selectedFarmers = this.farmers.slice(0, randomInt(3, 12));
      const totalKg = randomInt(500, 2000);
      
      const farmContributions = selectedFarmers.map((farmer, index) => {
        const kg = index === selectedFarmers.length - 1 
          ? totalKg - selectedFarmers.slice(0, -1).reduce((sum, _, i) => sum + Math.floor(totalKg / selectedFarmers.length), 0)
          : Math.floor(totalKg / selectedFarmers.length);
        
        return {
          farmerId: farmer.farmerId,
          kg,
          percentage: (kg / totalKg) * 100
        };
      });

      const batch: Batch = {
        batchId: `BATCH-2024-${String(i + 1).padStart(4, '0')}`,
        productId: product.productId,
        productName: product.name,
        createdAt: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString(),
        totalKg,
        currentKg: Math.floor(totalKg * randomFloat(0.7, 1)),
        status: randomFromArray(["harvested", "collected", "processed", "distributed", "sold"]),
        farmContributions,
        qrCode: `QR-${i + 1}-${Math.random().toString(36).substr(2, 9)}`,
        expiryDate: new Date(Date.now() + Math.random() * 730 * 24 * 60 * 60 * 1000).toISOString(),
        certifications: certifications.filter(() => Math.random() > 0.6),
        journeySteps: [
          {
            step: "Harvested",
            entityId: randomFromArray(selectedFarmers).farmerId,
            timestamp: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
            location: randomFromArray(selectedFarmers).geo,
            status: "verified"
          },
          {
            step: "Collected",
            entityId: randomFromArray(this.collectors).collectorId,
            timestamp: new Date(Date.now() - Math.random() * 25 * 24 * 60 * 60 * 1000).toISOString(),
            location: randomFromArray(this.collectors).geo,
            status: "verified"
          },
          {
            step: "Processed",
            entityId: randomFromArray(this.factories).factoryId,
            timestamp: new Date(Date.now() - Math.random() * 20 * 24 * 60 * 60 * 1000).toISOString(),
            location: randomFromArray(this.factories).geo,
            status: randomFromArray(["verified", "pending", "flagged"])
          }
        ]
      };
      this.batches.push(batch);
    }
  }

  getAllData() {
    return {
      farmers: this.farmers,
      collectors: this.collectors,
      factories: this.factories,
      distributors: this.distributors,
      retailers: this.retailers,
      batches: this.batches,
      products: ayurvedicHerbs,
      paymentRecords: this.paymentRecords,
      qualityTests: this.qualityTests,
      summary: {
        totalFarmers: this.farmers.length,
        totalCollectors: this.collectors.length,
        totalFactories: this.factories.length,
        totalBatches: this.batches.length,
        totalVolume: this.batches.reduce((sum, b) => sum + b.totalKg, 0),
        verificationRate: 95.2, // Mock verification rate percentage
        totalValue: this.batches.reduce((sum, b) => sum + (b.totalKg * 500), 0) // Mock total value calculation
      }
    };
  }

  generateCompleteDataset() {
    this.generateFarmers(200);
    this.generateCollectors(30);
    this.generateFactories(8);
    this.generateDistributors(10);
    this.generateRetailers(100);
    this.generateBatches(50);
    return this.getAllData();
  }
}

// Export singleton instance and sample data
export const mockDataGenerator = new MockDataGenerator();
export const sampleData = mockDataGenerator.generateCompleteDataset();