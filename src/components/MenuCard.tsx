import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { Badge } from "./ui/badge";
import { Plus, Minus } from "lucide-react";
import { useState } from "react";

interface MenuCardProps {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl?: string;
  isVegetarian: boolean;
  onAddToCart: (id: string, quantity: number) => void;
}

export const MenuCard = ({
  id,
  name,
  description,
  price,
  imageUrl,
  isVegetarian,
  onAddToCart,
}: MenuCardProps) => {
  const [quantity, setQuantity] = useState(1);

  const handleIncrement = () => setQuantity((prev) => prev + 1);
  const handleDecrement = () => setQuantity((prev) => Math.max(1, prev - 1));

  return (
    <Card className="overflow-hidden group hover:shadow-luxury transition-all duration-300 bg-gradient-card">
      <div className="relative h-48 overflow-hidden">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={name}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full bg-muted flex items-center justify-center">
            <span className="text-muted-foreground">No image</span>
          </div>
        )}
        {isVegetarian && (
          <Badge className="absolute top-2 right-2 bg-green-600">Veg</Badge>
        )}
      </div>
      <CardContent className="p-4">
        <h3 className="text-xl font-semibold mb-2">{name}</h3>
        <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
          {description}
        </p>
        <div className="flex items-center justify-between">
          <span className="text-2xl font-bold text-accent">₹{price}</span>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 border border-border rounded-md">
              <Button
                size="icon"
                variant="ghost"
                className="h-8 w-8"
                onClick={handleDecrement}
              >
                <Minus className="h-4 w-4" />
              </Button>
              <span className="w-8 text-center">{quantity}</span>
              <Button
                size="icon"
                variant="ghost"
                className="h-8 w-8"
                onClick={handleIncrement}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <Button
              onClick={() => {
                onAddToCart(id, quantity);
                setQuantity(1);
              }}
              className="bg-gradient-hero hover:opacity-90"
            >
              Add
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
