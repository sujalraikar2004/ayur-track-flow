import { useRef, useEffect, useState, useCallback, useMemo } from "react";
import { Canvas, useFrame, useThree, extend } from "@react-three/fiber";
import { OrbitControls, Text, Html } from "@react-three/drei";
import * as THREE from "three";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { X, MapPin, Calendar, DollarSign, ShieldCheck, AlertTriangle, Clock, Phone, Eye, ZoomIn, ZoomOut, RotateCcw } from "lucide-react";
import type { Batch, Farmer, Collector, Factory, Distributor, Retailer } from "@/data/types";

// Camera controller component for better navigation
const CameraController = ({ autoFitNodes }: { autoFitNodes: boolean }) => {
  const { camera, gl } = useThree();
  const controlsRef = useRef<any>();

  useEffect(() => {
    if (autoFitNodes && controlsRef.current) {
      const box = new THREE.Box3();
      // Assuming nodes span from -20 to 20 in x,z and -20 to 5 in y
      box.setFromCenterAndSize(new THREE.Vector3(0, -7.5, 0), new THREE.Vector3(40, 25, 40));
      
      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z);
      const fov = (camera as THREE.PerspectiveCamera).fov * (Math.PI / 180);
      const cameraDistance = Math.abs(maxDim / 2 / Math.tan(fov / 2)) * 1.5;
      
      camera.position.set(center.x, center.y + cameraDistance * 0.3, center.z + cameraDistance);
      camera.lookAt(center);
      
      if (controlsRef.current) {
        controlsRef.current.target.copy(center);
        controlsRef.current.update();
      }
    }
  }, [autoFitNodes, camera]);

  return (
    <OrbitControls 
      ref={controlsRef}
      enablePan={true} 
      enableZoom={true} 
      enableRotate={true}
      maxDistance={80}
      minDistance={3}
      maxPolarAngle={Math.PI}
      minPolarAngle={0}
      enableDamping={true}
      dampingFactor={0.05}
      zoomSpeed={0.5}
      panSpeed={0.8}
      rotateSpeed={0.4}
    />
  );
};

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
  isVisible: boolean;
}

const Node = ({ node, onClick, isSelected, isVisible }: NodeProps) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  
  useFrame((state) => {
    if (meshRef.current && isVisible) {
      meshRef.current.rotation.y += 0.005;
      const targetScale = hovered || isSelected ? 1.3 : 1;
      meshRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
    }
  });

  const getNodeColor = () => {
    if (node.status === "verified") return "#22c55e";
    if (node.status === "pending") return "#eab308";
    if (node.status === "flagged") return "#ef4444";
    return "#6b7280";
  };

  const getNodeSize = () => {
    switch (node.type) {
      case "batch": return 1.8;
      case "farmer": return 0.9;
      case "collector": return 1.1;
      case "factory": return 1.4;
      case "distributor": return 1.2;
      case "retailer": return 1.0;
      default: return 1.0;
    }
  };

  if (!isVisible) return null;

  return (
    <group position={node.position}>
      <mesh
        ref={meshRef}
        onClick={() => onClick(node)}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
      >
        <sphereGeometry args={[getNodeSize(), 20, 20]} />
        <meshStandardMaterial 
          color={getNodeColor()} 
          transparent 
          opacity={hovered || isSelected ? 0.95 : 0.8}
          emissive={getNodeColor()}
          emissiveIntensity={hovered || isSelected ? 0.25 : 0.1}
          roughness={0.3}
          metalness={0.1}
        />
      </mesh>
      
      <Text
        position={[0, getNodeSize() + 0.8, 0]}
        fontSize={0.4}
        color="#222"
        anchorX="center"
        anchorY="middle"
      >
        {node.type.toUpperCase()}
      </Text>
      
      <Text
        position={[0, getNodeSize() + 1.3, 0]}
        fontSize={0.25}
        color="#555"
        anchorX="center"
        anchorY="middle"
        maxWidth={6}
      >
        {node.name.length > 20 ? node.name.substring(0, 20) + "..." : node.name}
      </Text>
    </group>
  );
};

const ConnectionLine = ({ start, end, isVisible }: { 
  start: [number, number, number], 
  end: [number, number, number],
  isVisible: boolean 
}) => {
  const lineRef = useRef<THREE.Line>(null);
  
  useFrame(() => {
    if (lineRef.current && isVisible) {
      const opacity = isVisible ? 0.7 : 0;
      (lineRef.current.material as THREE.LineBasicMaterial).opacity = opacity;
    }
  });

  if (!isVisible) return null;

  const points = [new THREE.Vector3(...start), new THREE.Vector3(...end)];
  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  
  return (
    <primitive 
      ref={lineRef}
      object={new THREE.Line(geometry, new THREE.LineBasicMaterial({ 
        color: "#10b981", 
        transparent: true, 
        opacity: 0.7,
        linewidth: 2
      }))} 
    />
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

export const ImprovedTraceabilityTree = ({ 
  batch, farmers, collectors, factories, distributors, retailers 
}: TraceabilityTreeProps) => {
  const [selectedNode, setSelectedNode] = useState<TreeNodeData | null>(null);
  const [expandedLevels, setExpandedLevels] = useState<Set<string>>(new Set(["batch"]));
  const [autoFit, setAutoFit] = useState(false);
  const [focusMode, setFocusMode] = useState<string | null>(null);

  // Memoized tree generation for performance
  const nodes = useMemo(() => {
    const nodeList: TreeNodeData[] = [];
    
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
    nodeList.push(batchNode);

    if (expandedLevels.has("batch")) {
      // Farmer nodes optimized positioning
      const farmerRadius = 10;
      const farmerCount = Math.min(batch.farmContributions.length, 12); // Limit for performance
      batch.farmContributions.slice(0, farmerCount).forEach((contrib, index) => {
        const farmer = farmers.find(f => f.farmerId === contrib.farmerId);
        if (farmer) {
          const angle = (index / farmerCount) * Math.PI * 2;
          const farmerNode: TreeNodeData = {
            id: farmer.farmerId,
            type: "farmer",
            name: farmer.name,
            position: [
              Math.cos(angle) * farmerRadius,
              -4,
              Math.sin(angle) * farmerRadius
            ],
            connections: [batch.batchId],
            status: "verified",
            metadata: { ...farmer, contribution: contrib }
          };
          nodeList.push(farmerNode);
          batchNode.connections.push(farmer.farmerId);
        }
      });

      // Collector level with better spacing
      if (expandedLevels.has("collector")) {
        const collectorRadius = 15;
        const collectorCount = Math.min(collectors.length, 6);
        collectors.slice(0, collectorCount).forEach((collector, index) => {
          const angle = (index / collectorCount) * Math.PI * 2;
          const collectorNode: TreeNodeData = {
            id: collector.collectorId,
            type: "collector",
            name: collector.name,
            position: [
              Math.cos(angle) * collectorRadius,
              -8,
              Math.sin(angle) * collectorRadius
            ],
            connections: batch.farmContributions.slice(0, farmerCount).map(c => c.farmerId),
            status: "verified",
            metadata: collector
          };
          nodeList.push(collectorNode);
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
            position: [0, -12, 0],
            connections: collectors.slice(0, 6).map(c => c.collectorId),
            status: "verified",
            metadata: factory
          };
          nodeList.push(factoryNode);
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
            position: [0, -16, 0],
            connections: factories.slice(0, 1).map(f => f.factoryId),
            status: "verified",
            metadata: distributor
          };
          nodeList.push(distributorNode);
        }
      }

      // Retailer level with improved layout
      if (expandedLevels.has("retailer")) {
        const retailerRadius = 12;
        const retailerCount = Math.min(retailers.length, 8);
        retailers.slice(0, retailerCount).forEach((retailer, index) => {
          const angle = (index / retailerCount) * Math.PI * 2;
          const retailerNode: TreeNodeData = {
            id: retailer.retailerId,
            type: "retailer",
            name: retailer.name,
            position: [
              Math.cos(angle) * retailerRadius,
              -20,
              Math.sin(angle) * retailerRadius
            ],
            connections: distributors.slice(0, 1).map(d => d.distributorId),
            status: "verified",
            metadata: retailer
          };
          nodeList.push(retailerNode);
        });
      }
    }

    return nodeList;
  }, [batch, farmers, collectors, factories, distributors, retailers, expandedLevels]);

  const handleNodeClick = useCallback((node: TreeNodeData) => {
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
  }, [expandedLevels]);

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
                <Phone className="w-4 h-4" />
                <span className="text-sm">{metadata.phone}</span>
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
                <Phone className="w-4 h-4" />
                <span className="text-sm">{metadata.phone}</span>
              </div>
              <div className="text-sm">License: {metadata.licenseNumber}</div>
              <div className="text-sm">Vehicle: {metadata.vehicleNumber}</div>
              <div className="text-sm">Average Grade: {metadata.averageGrade}</div>
              {metadata.description && (
                <p className="text-xs text-muted-foreground mt-2">{metadata.description}</p>
              )}
            </div>
          );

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
      <Card className="absolute top-4 right-4 w-80 p-4 z-10 analytics-card animate-fade-in">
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

  const visibleNodes = focusMode ? 
    nodes.filter(node => node.type === focusMode || node.type === "batch") : 
    nodes;

  return (
    <div className="relative w-full h-screen bg-gradient-to-br from-background to-secondary/30">
      <Canvas camera={{ position: [0, 5, 25], fov: 60 }}>
        <ambientLight intensity={0.7} />
        <pointLight position={[20, 20, 20]} intensity={1} />
        <pointLight position={[-20, -20, -20]} intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={0.3} />
        
        {visibleNodes.map(node => (
          <Node
            key={node.id}
            node={node}
            onClick={handleNodeClick}
            isSelected={selectedNode?.id === node.id}
            isVisible={!focusMode || node.type === focusMode || node.type === "batch"}
          />
        ))}
        
        {visibleNodes.map(node => 
          node.connections.map(connectionId => {
            const connectedNode = visibleNodes.find(n => n.id === connectionId);
            if (connectedNode) {
              return (
                <ConnectionLine
                  key={`${node.id}-${connectionId}`}
                  start={node.position}
                  end={connectedNode.position}
                  isVisible={!focusMode || node.type === focusMode || node.type === "batch"}
                />
              );
            }
            return null;
          })
        )}
        
        <CameraController autoFitNodes={autoFit} />
      </Canvas>

      {renderNodeDetails()}

      {/* Enhanced Navigation Controls */}
      <div className="absolute bottom-4 left-4 space-y-3">
        <div className="flex space-x-2">
          <Button
            onClick={() => setExpandedLevels(new Set(["batch", "collector", "factory", "distributor", "retailer"]))}
            variant="secondary"
            size="sm"
          >
            <Eye className="w-4 h-4 mr-2" />
            Expand All
          </Button>
          <Button
            onClick={() => setExpandedLevels(new Set(["batch"]))}
            variant="outline"
            size="sm"
          >
            Collapse All
          </Button>
        </div>
        
        <div className="flex space-x-2">
          <Button
            onClick={() => setAutoFit(!autoFit)}
            variant={autoFit ? "default" : "outline"}
            size="sm"
          >
            <ZoomIn className="w-4 h-4 mr-2" />
            Auto Fit
          </Button>
          <Button
            onClick={() => setFocusMode(null)}
            variant="outline"
            size="sm"
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            Reset View
          </Button>
        </div>

        {/* Focus Mode Controls */}
        <div className="grid grid-cols-2 gap-1">
          {["farmer", "collector", "factory", "retailer"].map(type => (
            <Button
              key={type}
              onClick={() => setFocusMode(focusMode === type ? null : type)}
              variant={focusMode === type ? "default" : "outline"}
              size="sm"
              className="text-xs"
            >
              {type}
            </Button>
          ))}
        </div>
      </div>

      {/* Level indicators */}
      <div className="absolute top-4 left-4 space-y-2">
        <h3 className="font-bold text-lg">Supply Chain Journey</h3>
        <div className="space-y-1">
          {["batch", "collector", "factory", "distributor", "retailer"].map(level => (
            <Badge 
              key={level}
              variant={expandedLevels.has(level) ? "default" : "outline"}
              className="mr-2"
            >
              {level.charAt(0).toUpperCase() + level.slice(1)}
            </Badge>
          ))}
        </div>
      </div>
    </div>
  );
};
