import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { QrCode, Leaf, ShieldCheck } from "lucide-react";
import type { Product } from "@/data/types";

interface ProductCardProps {
  product: Product;
  onScanQR: (productId: string) => void;
}

export const ProductCard = ({ product, onScanQR }: ProductCardProps) => {
  return (
    <Card className="group overflow-hidden hover:shadow-glow transition-all duration-300 transform hover:scale-105">
      <div className="relative">
        <img 
          src={product.imageUrl}
          alt={product.name}
          className="w-full h-48 object-cover"
        />
        <div className="absolute top-4 right-4">
          <Badge className="bg-success text-success-foreground">
            <ShieldCheck className="w-3 h-3 mr-1" />
            Certified
          </Badge>
        </div>
      </div>
      
      <div className="p-6">
        <div className="flex items-start justify-between mb-3">
          <div>
            <h3 className="text-xl font-bold text-foreground group-hover:text-primary transition-colors">
              {product.name}
            </h3>
            <p className="text-sm text-muted-foreground italic">
              {product.scientificName}
            </p>
          </div>
          <Badge variant="secondary">
            <Leaf className="w-3 h-3 mr-1" />
            {product.category}
          </Badge>
        </div>

        <p className="text-muted-foreground mb-4 line-clamp-2">
          {product.description}
        </p>

        <div className="mb-4">
          <h4 className="text-sm font-semibold mb-2">Key Benefits:</h4>
          <div className="flex flex-wrap gap-1">
            {product.benefits.slice(0, 3).map((benefit, index) => (
              <Badge key={index} variant="outline" className="text-xs">
                {benefit}
              </Badge>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="text-sm">
            <span className="text-muted-foreground">Price: </span>
            <span className="font-semibold text-primary">
              ₹{product.priceRange.min} - ₹{product.priceRange.max}/kg
            </span>
          </div>
          
          <Button 
            onClick={() => onScanQR(product.productId)}
            className="btn-hero"
            size="sm"
          >
            <QrCode className="w-4 h-4 mr-2" />
            Scan QR
          </Button>
        </div>

        <div className="mt-4 pt-4 border-t border-border">
          <p className="text-xs text-muted-foreground">
            <strong>Dosage:</strong> {product.dosage}
          </p>
        </div>
      </div>
    </Card>
  );
};