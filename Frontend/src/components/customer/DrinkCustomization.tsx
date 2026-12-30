import React, { useState } from 'react';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Textarea } from '../ui/textarea';
import { Checkbox } from '../ui/checkbox';
import { Badge } from '../ui/badge';
import { ArrowLeft, Plus, Minus, Coffee } from 'lucide-react';
import { MenuItem, OrderItem } from '../../App';

interface DrinkCustomizationProps {
  drink: MenuItem;
  onAddToCart: (item: OrderItem) => void;
  onBack: () => void;
}

export function DrinkCustomization({ drink, onAddToCart, onBack }: DrinkCustomizationProps) {
  const [selectedSize, setSelectedSize] = useState<'small' | 'medium' | 'large'>('medium');
  const [selectedAddOns, setSelectedAddOns] = useState<string[]>([]);
  const [specialNotes, setSpecialNotes] = useState('');
  const [quantity, setQuantity] = useState(1);

  const addOns = [
    { id: 'extra-shot', name: 'Extra Shot', price: 5, category: 'coffee' },
    { id: 'decaf', name: 'Decaf', price: 0, category: 'coffee' },
    { id: 'almond-milk', name: 'Almond Milk', price: 3, category: 'milk' },
    { id: 'oat-milk', name: 'Oat Milk', price: 4, category: 'milk' },
    { id: 'soy-milk', name: 'Soy Milk', price: 3, category: 'milk' },
    { id: 'coconut-milk', name: 'Coconut Milk', price: 3, category: 'milk' },
    { id: 'extra-hot', name: 'Extra Hot', price: 0, category: 'temperature' },
    { id: 'extra-cold', name: 'Extra Cold', price: 0, category: 'temperature' },
    { id: 'less-sugar', name: 'Less Sugar', price: 0, category: 'sweetness' },
    { id: 'no-sugar', name: 'No Sugar', price: 0, category: 'sweetness' },
    { id: 'extra-sweet', name: 'Extra Sweet', price: 2, category: 'sweetness' },
    { id: 'extra-foam', name: 'Extra Foam', price: 0, category: 'extras' },
    { id: 'whipped-cream', name: 'Whipped Cream', price: 4, category: 'extras' },
    { id: 'vanilla-syrup', name: 'Vanilla Syrup', price: 3, category: 'syrups' },
    { id: 'caramel-syrup', name: 'Caramel Syrup', price: 3, category: 'syrups' },
    { id: 'hazelnut-syrup', name: 'Hazelnut Syrup', price: 3, category: 'syrups' }
  ];

  const addOnCategories = {
    coffee: 'Coffee Options',
    milk: 'Milk Alternatives',
    temperature: 'Temperature',
    sweetness: 'Sweetness Level',
    extras: 'Extras',
    syrups: 'Flavor Syrups'
  };

  const toggleAddOn = (addOnId: string) => {
    setSelectedAddOns(prev => 
      prev.includes(addOnId) 
        ? prev.filter(id => id !== addOnId)
        : [...prev, addOnId]
    );
  };

  const calculatePrice = () => {
    let price = drink.sizes[selectedSize];
    const addOnPrice = selectedAddOns.reduce((sum, addOnId) => {
      const addOn = addOns.find(a => a.id === addOnId);
      return sum + (addOn?.price || 0);
    }, 0);
    return (price + addOnPrice) * quantity;
  };

  const handleAddToCart = () => {
    const addOnNames = selectedAddOns.map(id => {
      const addOn = addOns.find(a => a.id === id);
      return addOn?.name || id;
    });

    const orderItem: OrderItem = {
      id: Date.now().toString(),
      drinkId: drink.id,
      drinkName: drink.name,
      size: selectedSize,
      price: calculatePrice(),
      addOns: addOnNames,
      specialNotes: specialNotes.trim() || undefined,
      quantity
    };

    onAddToCart(orderItem);
  };

  const getAddOnsByCategory = (category: string) => {
    return addOns.filter(addOn => addOn.category === category);
  };

  return (
    <div className="max-w-2xl mx-auto spacing-mobile">
      <div className="mb-6">
        <Button 
          variant="ghost" 
          size="sm"
          onClick={onBack}
          className="text-muted-foreground hover:text-foreground hover:bg-secondary mb-4 touch-target"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back to Menu
        </Button>
      </div>

      <Card className="cafe-card animate-fade-in-up">
        <CardHeader>
          <div className="flex items-start gap-4">
            <img 
              src={drink.image} 
              alt={drink.name}
              className="w-20 h-20 rounded-lg object-cover border-2 border-border shadow-cafe"
            />
            <div className="flex-1">
              <CardTitle className="text-xl text-foreground flex items-center gap-2">
                <Coffee className="w-5 h-5 text-primary" />
                {drink.name}
              </CardTitle>
              <p className="text-muted-foreground mt-1">{drink.description}</p>
              <Badge variant="secondary" className="mt-2">
                Base price: {drink.basePrice} SAR
              </Badge>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Size Selection */}
          <div>
            <h3 className="text-lg text-foreground mb-3">Size</h3>
            <div className="grid grid-cols-3 gap-3">
              {(['small', 'medium', 'large'] as const).map((size) => (
                <Button
                  key={size}
                  variant={selectedSize === size ? "default" : "outline"}
                  className={`h-16 flex flex-col touch-target ${
                    selectedSize === size 
                      ? 'bg-primary hover:bg-primary/90 text-primary-foreground' 
                      : 'border-border text-foreground hover:bg-secondary'
                  }`}
                  onClick={() => setSelectedSize(size)}
                >
                  <span className="capitalize text-sm">{size}</span>
                  <span className="text-xs mt-1">{drink.sizes[size]} SAR</span>
                </Button>
              ))}
            </div>
          </div>

          {/* Add-ons by Category */}
          <div>
            <h3 className="text-lg text-foreground mb-3">Customize Your Drink</h3>
            <div className="space-y-4">
              {Object.entries(addOnCategories).map(([categoryKey, categoryName]) => {
                const categoryAddOns = getAddOnsByCategory(categoryKey);
                if (categoryAddOns.length === 0) return null;

                return (
                  <div key={categoryKey}>
                    <h4 className="text-sm text-muted-foreground mb-2">{categoryName}</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {categoryAddOns.map((addOn) => (
                        <div 
                          key={addOn.id}
                          className="flex items-center space-x-3 p-3 rounded-lg border border-border hover:bg-secondary transition-colors cursor-pointer"
                          onClick={() => toggleAddOn(addOn.id)}
                        >
                          <Checkbox
                            id={addOn.id}
                            checked={selectedAddOns.includes(addOn.id)}
                            onCheckedChange={() => toggleAddOn(addOn.id)}
                            className="border-primary data-[state=checked]:bg-primary"
                          />
                          <label 
                            htmlFor={addOn.id}
                            className="flex-1 text-sm text-foreground cursor-pointer"
                          >
                            {addOn.name}
                          </label>
                          {addOn.price > 0 && (
                            <Badge variant="outline" className="text-xs">
                              +{addOn.price} SAR
                            </Badge>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Special Notes */}
          <div>
            <h3 className="text-lg text-foreground mb-3">Special Notes (Optional)</h3>
            <Textarea
              placeholder="Any special instructions or preferences..."
              value={specialNotes}
              onChange={(e) => setSpecialNotes(e.target.value)}
              className="bg-input-background border-border focus:border-primary focus:ring-2 focus:ring-primary/20"
              rows={3}
            />
          </div>

          {/* Quantity */}
          <div>
            <h3 className="text-lg text-foreground mb-3">Quantity</h3>
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                disabled={quantity <= 1}
                className="border-border text-foreground hover:bg-secondary touch-target"
              >
                <Minus className="w-4 h-4" />
              </Button>
              <span className="text-lg text-foreground w-8 text-center">{quantity}</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setQuantity(quantity + 1)}
                className="border-border text-foreground hover:bg-secondary touch-target"
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Order Summary */}
          {selectedAddOns.length > 0 && (
            <div className="bg-secondary p-4 rounded-lg">
              <h4 className="text-sm text-foreground mb-2">Your customizations:</h4>
              <div className="flex flex-wrap gap-1">
                {selectedAddOns.map(addOnId => {
                  const addOn = addOns.find(a => a.id === addOnId);
                  return (
                    <Badge key={addOnId} variant="outline" className="text-xs">
                      {addOn?.name}
                      {addOn?.price ? ` (+${addOn.price})` : ''}
                    </Badge>
                  );
                })}
              </div>
            </div>
          )}

          {/* Add to Order Button */}
          <div className="pt-4 border-t border-border">
            <div className="flex items-center justify-between mb-4">
              <span className="text-foreground">Total:</span>
              <span className="text-xl text-foreground">{calculatePrice()} SAR</span>
            </div>
            <Button 
              onClick={handleAddToCart}
              className="w-full h-12 bg-primary hover:bg-primary/90 text-primary-foreground text-lg touch-target shadow-cafe hover:shadow-cafe-lg transition-all"
            >
              Add to Order
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}