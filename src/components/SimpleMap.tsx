import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapPin } from 'lucide-react';
import type { Batch, Farmer, Collector, Factory } from '@/data/types';

interface SimpleMapProps {
  batch: Batch;
  farmers: Farmer[];
  collectors: Collector[];
  factories: Factory[];
}

export const SimpleMap = ({ batch, farmers, collectors, factories }: SimpleMapProps) => {
  const batchFarmers = farmers.filter(f => 
    batch.farmContributions.some(contrib => contrib.farmerId === f.farmerId)
  );

  return (
    <Card className="analytics-card">
      <div className="p-4 border-b border-border">
        <h3 className="text-lg font-semibold">Supply Chain Route Map</h3>
        <p className="text-sm text-muted-foreground">
          Geographic distribution of supply chain participants
        </p>
      </div>
      
      <div className="p-6 space-y-6">
        {/* Farmers Section */}
        <div>
          <h4 className="font-semibold mb-3 flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-success"></div>
            Farmers ({batchFarmers.length})
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {batchFarmers.slice(0, 6).map((farmer) => (
              <div key={farmer.farmerId} className="flex items-center gap-3 p-3 bg-muted/20 rounded-lg">
                {farmer.profileImage && (
                  <img src={farmer.profileImage} alt={farmer.name} className="w-10 h-10 rounded-full object-cover" />
                )}
                <div>
                  <div className="font-medium">{farmer.name}</div>
                  <div className="text-sm text-muted-foreground flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {farmer.district}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Supply Chain Flow */}
        <div className="text-center">
          <div className="flex items-center justify-center space-x-4">
            <Badge className="node-farmer">Farmers</Badge>
            <span>→</span>
            <Badge className="node-collector">Collectors</Badge>
            <span>→</span>
            <Badge className="node-factory">Factory</Badge>
            <span>→</span>
            <Badge className="node-distributor">Distributor</Badge>
            <span>→</span>
            <Badge className="node-retailer">Retailer</Badge>
          </div>
        </div>

        <div className="text-center text-sm text-muted-foreground">
          Interactive map with full route visualization coming soon...
        </div>
      </div>
    </Card>
  );
};