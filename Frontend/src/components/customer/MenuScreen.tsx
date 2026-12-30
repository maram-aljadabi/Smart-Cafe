import React, { useState } from 'react';
import { Button } from '../ui/button';
import { Card, CardContent } from '../ui/card';
import { Badge } from '../ui/badge';
import { Plus, Star, Clock } from 'lucide-react';
import { DrinkCustomization } from './DrinkCustomization';
import { MenuItem, OrderItem } from '../../App';

interface MenuScreenProps {
  category: MenuItem['category'];
  menuItems: MenuItem[];
  onAddToCart: (item: OrderItem) => void;
}

export function MenuScreen({ category, menuItems, onAddToCart }: MenuScreenProps) {
  const [selectedDrink, setSelectedDrink] = useState<MenuItem | null>(null);

  const categoryNames = {
    hot: 'Hot Drinks',
    cold: 'Cold Drinks',
    'ice-blended': 'Ice Blended',
    desserts: 'Desserts',
    juices: 'Juices'
  };

  const handleOrderClick = (drink: MenuItem) => {
    setSelectedDrink(drink);
  };

  const handleAddToCart = (item: OrderItem) => {
    onAddToCart(item);
    setSelectedDrink(null);
  };

  if (selectedDrink) {
    return (
      <DrinkCustomization 
        drink={selectedDrink}
        onAddToCart={handleAddToCart}
        onBack={() => setSelectedDrink(null)}
      />
    );
  }

  return (
    <div className="max-w-4xl mx-auto spacing-mobile">
      <div className="mb-6 animate-fade-in-up">
        <h2 className="text-2xl text-foreground mb-2">{categoryNames[category]}</h2>
        <p className="text-muted-foreground">Choose from our selection of {menuItems.length} items</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {menuItems.map((item, index) => (
          <Card 
            key={item.id}
            className="cafe-card overflow-hidden group"
            style={{ animationDelay: `${index * 100}ms` }}
          >
            <div className="relative">
              <img 
                src={item.image} 
                alt={item.name}
                className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                loading="lazy"
              />
              <div className="absolute top-2 right-2">
                <Badge className="bg-card/90 text-foreground border shadow-cafe">
                  {item.basePrice} SAR
                </Badge>
              </div>
              <div className="absolute top-2 left-2">
                <div className="flex items-center gap-1 text-xs text-white bg-black/50 px-2 py-1 rounded-full">
                  <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                  <span>4.8</span>
                </div>
              </div>
              <div className="absolute bottom-2 right-2">
                <div className="flex items-center gap-1 text-xs text-white bg-black/50 px-2 py-1 rounded-full">
                  <Clock className="w-3 h-3" />
                  <span>5-10 min</span>
                </div>
              </div>
            </div>
            
            <CardContent className="p-4">
              <div className="space-y-3">
                <div>
                  <h3 className="text-lg text-foreground group-hover:text-primary transition-colors">
                    {item.name}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2">
                    {item.description}
                  </p>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="text-xs text-muted-foreground">
                    From {Math.min(item.sizes.small, item.sizes.medium, item.sizes.large)} SAR
                  </div>
                  <Button 
                    onClick={() => handleOrderClick(item)}
                    size="sm"
                    className="bg-primary hover:bg-primary/90 text-primary-foreground touch-target group-hover:shadow-cafe-lg transition-all"
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    Order
                  </Button>
                </div>

                {/* Size indicators */}
                <div className="flex items-center gap-2 pt-2 border-t border-border">
                  <span className="text-xs text-muted-foreground">Sizes:</span>
                  <div className="flex gap-1">
                    {Object.entries(item.sizes).map(([size, price]) => (
                      <Badge 
                        key={size} 
                        variant="outline" 
                        className="text-xs px-1 py-0"
                      >
                        {size.charAt(0).toUpperCase()} - {price}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {menuItems.length === 0 && (
        <div className="text-center py-12 animate-fade-in-up">
          <div className="text-muted-foreground mb-4">
            <Plus className="w-16 h-16 mx-auto" />
          </div>
          <h3 className="text-xl text-foreground mb-2">No items available</h3>
          <p className="text-muted-foreground">This category is currently empty or all items are unavailable.</p>
        </div>
      )}
    </div>
  );
}