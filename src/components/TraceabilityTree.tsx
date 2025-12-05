import { useRef, useEffect, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Text, Html } from "@react-three/drei";
import * as THREE from "three";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { X, MapPin, Calendar, DollarSign, ShieldCheck, AlertTriangle, Clock } from "lucide-react";
import type { Batch, Farmer, Collector, Factory, Distributor, Retailer } from "@/data/types";

interface TreeNodeData {
  id: string;
  type: "batch" | "farmer" | "collector" | "factory" | "distributor" | "retailer";
  name: string;
  position: [number, number, number];
  connections: string[];
  status: "verified" | "pending" | "flagged";
  metadata: any;
}

interface NodeProps {
  node: TreeNodeData;
  onClick: (node: TreeNodeData) => void;
  isSelected: boolean;
}

const Node = ({ node, onClick, isSelected }: NodeProps) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.01;
      if (hovered || isSelected) {
        meshRef.current.scale.setScalar(1.2);
      } else {
        meshRef.current.scale.setScalar(1);
      }
    }
  });

  const getNodeColor = () => {
    if (node.status === "verified") return "#22c55e"; // success
    if (node.status === "pending") return "#eab308"; // warning  
    if (node.status === "flagged") return "#ef4444"; // destructive
    return "#6b7280"; // muted
  };

  const getNodeSize = () => {
    switch (node.type) {
      case "batch": return 1.5;
      case "farmer": return 0.8;
      case "collector": return 1.0;
      case "factory": return 1.2;
      case "distributor": return 1.1;
      case "retailer": return 0.9;
      default: return 1.0;
    }
  };

  return (
    <group position={node.position}>
      <mesh
        ref={meshRef}
        onClick={() => onClick(node)}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
      >
        <sphereGeometry args={[getNodeSize(), 16, 16]} />
        <meshStandardMaterial 
          color={getNodeColor()} 
          transparent 
          opacity={hovered || isSelected ? 0.9 : 0.7}
          emissive={getNodeColor()}
          emissiveIntensity={hovered || isSelected ? 0.2 : 0.1}
        />
      </mesh>
      
      <Text
        position={[0, getNodeSize() + 0.5, 0]}
        fontSize={0.3}
        color="#333"
        anchorX="center"
        anchorY="middle"
      >
        {node.type.toUpperCase()}
      </Text>
      
      <Text
        position={[0, getNodeSize() + 1, 0]}
        fontSize={0.2}
        color="#666"
        anchorX="center"
        anchorY="middle"
        maxWidth={4}
      >
        {node.name}
      </Text>
    </group>
  );
};

const ConnectionLine = ({ start, end }: { start: [number, number, number], end: [number, number, number] }) => {
  const points = [new THREE.Vector3(...start), new THREE.Vector3(...end)];
  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  
  return (
    <primitive object={new THREE.Line(geometry, new THREE.LineBasicMaterial({ 
      color: "#10b981", 
      transparent: true, 
      opacity: 0.6 
    }))} />
  );
};

interface TraceabilityTreeProps {
  batch: Batch;
  farmers: Farmer[];
  collectors: Collector[];
  factories: Factory[];
  distributors: Distributor[];
  retailers: Retailer[];
}

export const TraceabilityTree = ({ 
  batch, farmers, collectors, factories, distributors, retailers 
}: TraceabilityTreeProps) => {
  const [selectedNode, setSelectedNode] = useState<TreeNodeData | null>(null);
  const [expandedLevels, setExpandedLevels] = useState<Set<string>>(new Set(["batch"]));

  const generateTreeNodes = (): TreeNodeData[] => {
    const nodes: TreeNodeData[] = [];
    
    // Root batch node
    const batchNode: TreeNodeData = {
      id: batch.batchId,
      type: "batch",
      name: batch.productName,
      position: [0, 0, 0],
      connections: [],
      status: batch.journeySteps.every(s => s.status === "verified") ? "verified" : 
              batch.journeySteps.some(s => s.status === "flagged") ? "flagged" : "pending",
      metadata: batch
    };
    nodes.push(batchNode);

    if (expandedLevels.has("batch")) {
      // Farmer nodes in a circle around batch
      const farmerRadius = 8;
      batch.farmContributions.forEach((contrib, index) => {
        const farmer = farmers.find(f => f.farmerId === contrib.farmerId);
        if (farmer) {
          const angle = (index / batch.farmContributions.length) * Math.PI * 2;
          const farmerNode: TreeNodeData = {
            id: farmer.farmerId,
            type: "farmer",
            name: farmer.name,
            position: [
              Math.cos(angle) * farmerRadius,
              -3,
              Math.sin(angle) * farmerRadius
            ],
            connections: [batch.batchId],
            status: "verified", // Simplified for demo
            metadata: { ...farmer, contribution: contrib }
          };
          nodes.push(farmerNode);
          batchNode.connections.push(farmer.farmerId);
        }
      });

      // Collector level
      if (expandedLevels.has("collector")) {
        const collectorRadius = 12;
        collectors.slice(0, 3).forEach((collector, index) => {
          const angle = (index / 3) * Math.PI * 2;
          const collectorNode: TreeNodeData = {
            id: collector.collectorId,
            type: "collector",
            name: collector.name,
            position: [
              Math.cos(angle) * collectorRadius,
              -6,
              Math.sin(angle) * collectorRadius
            ],
            connections: batch.farmContributions.map(c => c.farmerId),
            status: "verified",
            metadata: collector
          };
          nodes.push(collectorNode);
        });
      }

      // Factory level
      if (expandedLevels.has("factory")) {
        const factory = factories[0];
        if (factory) {
          const factoryNode: TreeNodeData = {
            id: factory.factoryId,
            type: "factory",
            name: factory.name,
            position: [0, -9, 0],
            connections: collectors.slice(0, 3).map(c => c.collectorId),
            status: "verified",
            metadata: factory
          };
          nodes.push(factoryNode);
        }
      }

      // Distributor level
      if (expandedLevels.has("distributor")) {
        const distributor = distributors[0];
        if (distributor) {
          const distributorNode: TreeNodeData = {
            id: distributor.distributorId,
            type: "distributor", 
            name: distributor.name,
            position: [0, -12, 0],
            connections: factories.slice(0, 1).map(f => f.factoryId),
            status: "verified",
            metadata: distributor
          };
          nodes.push(distributorNode);
        }
      }

      // Retailer level
      if (expandedLevels.has("retailer")) {
        const retailerRadius = 8;
        retailers.slice(0, 5).forEach((retailer, index) => {
          const angle = (index / 5) * Math.PI * 2;
          const retailerNode: TreeNodeData = {
            id: retailer.retailerId,
            type: "retailer",
            name: retailer.name,
            position: [
              Math.cos(angle) * retailerRadius,
              -15,
              Math.sin(angle) * retailerRadius
            ],
            connections: distributors.slice(0, 1).map(d => d.distributorId),
            status: "verified",
            metadata: retailer
          };
          nodes.push(retailerNode);
        });
      }
    }

    return nodes;
  };

  const nodes = generateTreeNodes();

  const handleNodeClick = (node: TreeNodeData) => {
    setSelectedNode(node);
    
    // Auto-expand next level
    if (node.type === "batch" && !expandedLevels.has("collector")) {
      setExpandedLevels(prev => new Set([...prev, "collector"]));
    } else if (node.type === "collector" && !expandedLevels.has("factory")) {
      setExpandedLevels(prev => new Set([...prev, "factory"]));
    } else if (node.type === "factory" && !expandedLevels.has("distributor")) {
      setExpandedLevels(prev => new Set([...prev, "distributor"]));
    } else if (node.type === "distributor" && !expandedLevels.has("retailer")) {
      setExpandedLevels(prev => new Set([...prev, "retailer"]));
    }
  };

  const renderNodeDetails = () => {
    if (!selectedNode) return null;

    const getStatusIcon = () => {
      switch (selectedNode.status) {
        case "verified": return <ShieldCheck className="w-5 h-5 text-success" />;
        case "pending": return <Clock className="w-5 h-5 text-warning" />;
        case "flagged": return <AlertTriangle className="w-5 h-5 text-destructive" />;
      }
    };

    const renderMetadata = () => {
      const { metadata } = selectedNode;
      
      switch (selectedNode.type) {
        case "batch":
          return (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                <span className="text-sm">Created: {new Date(metadata.createdAt).toLocaleDateString()}</span>
              </div>
              <div className="flex items-center gap-2">
                <DollarSign className="w-4 h-4" />
                <span className="text-sm">Total Volume: {metadata.totalKg} kg</span>
              </div>
              <div>
                <h5 className="font-semibold mb-2">Farm Contributions:</h5>
                {metadata.farmContributions.slice(0, 3).map((contrib: any) => (
                  <div key={contrib.farmerId} className="text-sm text-muted-foreground">
                    {contrib.kg} kg ({contrib.percentage.toFixed(1)}%)
                  </div>
                ))}
              </div>
            </div>
          );
        
        case "farmer":
          return (
            <div className="space-y-3">
              {metadata.profileImage && (
                <img src={metadata.profileImage} alt={metadata.name} className="w-16 h-16 rounded-full mx-auto object-cover" />
              )}
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                <span className="text-sm">{metadata.district}, {metadata.state}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm">📞 {metadata.phone}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm">Farm Size: {metadata.farmSize.toFixed(1)} acres</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm">Contribution: {metadata.contribution?.kg} kg</span>
              </div>
              <div>
                <h5 className="font-semibold mb-2">Certifications:</h5>
                <div className="flex flex-wrap gap-1">
                  {metadata.certifications.map((cert: string) => (
                    <Badge key={cert} variant="outline" className="text-xs">{cert}</Badge>
                  ))}
                </div>
              </div>
              <div className="text-sm">
                <span className="text-muted-foreground">Rating: </span>
                <span className="font-semibold">⭐ {metadata.rating.toFixed(1)}</span>
              </div>
              {metadata.description && (
                <p className="text-xs text-muted-foreground mt-2">{metadata.description}</p>
              )}
            </div>
          );

        case "collector":
          return (
            <div className="space-y-3">
              {metadata.profileImage && (
                <img src={metadata.profileImage} alt={metadata.name} className="w-16 h-16 rounded-full mx-auto object-cover" />
              )}
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                <span className="text-sm">{metadata.district}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm">📞 {metadata.phone}</span>
              </div>
              <div className="text-sm">License: {metadata.licenseNumber}</div>
              <div className="text-sm">Vehicle: {metadata.vehicleNumber}</div>
              <div className="text-sm">Average Grade: {metadata.averageGrade}</div>
              {metadata.description && (
                <p className="text-xs text-muted-foreground mt-2">{metadata.description}</p>
              )}
            </div>
          );

        case "factory":
          return (
            <div className="space-y-3">
              {metadata.facilityImage && (
                <img src={metadata.facilityImage} alt={metadata.name} className="w-full h-24 rounded object-cover" />
              )}
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                <span className="text-sm">{metadata.district}</span>
              </div>
              <div className="text-sm">Capacity: {metadata.capacity} kg/day</div>
              <div className="text-sm">Efficiency: {metadata.efficiency.toFixed(1)}%</div>
              <div className="text-sm">License: {metadata.licenseNumber}</div>
              <div>
                <h5 className="font-semibold mb-2">Certifications:</h5>
                <div className="flex flex-wrap gap-1">
                  {metadata.certifications.map((cert: string) => (
                    <Badge key={cert} variant="outline" className="text-xs">{cert}</Badge>
                  ))}
                </div>
              </div>
              {metadata.description && (
                <p className="text-xs text-muted-foreground mt-2">{metadata.description}</p>
              )}
            </div>
          );

        case "distributor":
          return (
            <div className="space-y-3">
              <div className="text-sm">Regions: {metadata.region.join(', ')}</div>
              <div className="text-sm">Warehouse Capacity: {metadata.warehouseCapacity} kg</div>
              <div className="text-sm">Delivery Efficiency: {metadata.deliveryEfficiency.toFixed(1)}%</div>
            </div>
          );

        case "retailer":
          return (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                <span className="text-sm">{metadata.district}</span>
              </div>
              <div className="text-sm">Type: {metadata.type}</div>
              <div className="text-sm">License: {metadata.license}</div>
              <div className="text-sm">Rating: ⭐ {metadata.rating.toFixed(1)}</div>
            </div>
          );
        
        default:
          return (
            <div className="text-sm text-muted-foreground">
              Click on nodes to explore the supply chain
            </div>
          );
      }
    };

    return (
      <Card className="absolute top-4 right-4 w-80 p-4 z-10 analytics-card">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            {getStatusIcon()}
            <h3 className="font-bold text-lg">{selectedNode.name}</h3>
          </div>
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => setSelectedNode(null)}
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
        
        <Badge className={`mb-4 ${
          selectedNode.type === "farmer" ? "node-farmer" :
          selectedNode.type === "collector" ? "node-collector" :
          selectedNode.type === "factory" ? "node-factory" :
          selectedNode.type === "distributor" ? "node-distributor" :
          selectedNode.type === "retailer" ? "node-retailer" :
          "node-customer"
        }`}>
          {selectedNode.type.toUpperCase()}
        </Badge>

        {renderMetadata()}
      </Card>
    );
  };

  return (
    <div className="relative w-full h-screen bg-gradient-to-br from-background to-secondary/30">
      <Canvas camera={{ position: [0, 5, 15], fov: 60 }}>
        <ambientLight intensity={0.6} />
        <pointLight position={[10, 10, 10]} intensity={0.8} />
        <pointLight position={[-10, -10, -10]} intensity={0.4} />
        
        {nodes.map(node => (
          <Node
            key={node.id}
            node={node}
            onClick={handleNodeClick}
            isSelected={selectedNode?.id === node.id}
          />
        ))}
        
        {nodes.map(node => 
          node.connections.map(connectionId => {
            const connectedNode = nodes.find(n => n.id === connectionId);
            if (connectedNode) {
              return (
                <ConnectionLine
                  key={`${node.id}-${connectionId}`}
                  start={node.position}
                  end={connectedNode.position}
                />
              );
            }
            return null;
          })
        )}
        
        <OrbitControls 
          enablePan={true} 
          enableZoom={true} 
          enableRotate={true}
          maxDistance={50}
          minDistance={5}
        />
      </Canvas>

      {renderNodeDetails()}

      <div className="absolute bottom-4 left-4 space-x-2">
        <Button
          onClick={() => setExpandedLevels(new Set(["batch", "collector", "factory", "distributor", "retailer"]))}
          variant="secondary"
        >
          Expand All
        </Button>
        <Button
          onClick={() => setExpandedLevels(new Set(["batch"]))}
          variant="outline"
        >
          Collapse
        </Button>
      </div>
    </div>
  );
};