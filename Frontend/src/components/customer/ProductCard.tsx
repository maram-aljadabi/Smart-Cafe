import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Minus, Star, Clock } from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Card, CardContent } from '../ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { ImageWithFallback } from '../figma/ImageWithFallback';
import { Product } from '../../types/database';

interface ProductCardProps {
  product: Product;
  viewMode: 'grid' | 'list';
  onAddToCart: (quantity: number) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  viewMode,
  onAddToCart
}) => {
  const [quantity, setQuantity] = useState(1);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  const handleAddToCart = () => {
    onAddToCart(quantity);
    setQuantity(1);
  };

  const ProductContent = () => (
    <>
      <div className={viewMode === 'grid' ? 'aspect-square mb-4' : 'w-24 h-24 flex-shrink-0'}>
        <ImageWithFallback
          src={product.image_url}
          alt={product.name}
          className="w-full h-full object-cover rounded-lg"
        />
        {!product.is_available && (
          <div className="absolute inset-0 bg-black/50 rounded-lg flex items-center justify-center">
            <Badge variant="secondary" className="bg-red-500 text-white">
              Not Available
            </Badge>
          </div>
        )}
      </div>

      <div className={viewMode === 'list' ? 'flex-1 mr-4' : ''}>
        <h3 className="text-lg mb-2" style={{ color: '#8B4513' }}>
          {product.name}
        </h3>
        
        <p className={`text-gray-600 text-sm mb-3 ${viewMode === 'list' ? 'line-clamp-2' : 'line-clamp-3'}`}>
          {product.description}
        </p>

        <div className="flex items-center justify-between mb-4">
          <span className="text-xl" style={{ color: '#D2691E' }}>
            ${Number(product.price).toFixed(2)}
          </span>
          
          <div className="flex items-center gap-1">
            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
            <span className="text-sm text-gray-600">4.5</span>
          </div>
        </div>

        {product.is_available && (
          <div className="space-y-3">
            <div className="flex items-center justify-center gap-3">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="h-8 w-8"
              >
                <Minus className="h-4 w-4" />
              </Button>
              
              <span className="text-lg w-8 text-center">{quantity}</span>
              
              <Button
                variant="outline"
                size="icon"
                onClick={() => setQuantity(quantity + 1)}
                className="h-8 w-8"
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>

            <Button
              className="w-full"
              onClick={handleAddToCart}
              style={{ backgroundColor: '#8B4513' }}
            >
              Add to Cart
            </Button>
          </div>
        )}
      </div>
    </>
  );

  if (viewMode === 'list') {
    return (
      <motion.div
        whileHover={{ scale: 1.02 }}
        transition={{ duration: 0.2 }}
      >
        <Card className="overflow-hidden">
          <CardContent className="p-4">
            <div className="flex items-start gap-4">
              <div className="relative">
                <ProductContent />
              </div>
              
              <div className="flex-shrink-0">
                <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" size="sm">
                      Details
                    </Button>
                  </DialogTrigger>
                  <ProductDetailDialog product={product} onAddToCart={onAddToCart} />
                </Dialog>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      transition={{ duration: 0.2 }}
    >
      <Card className="overflow-hidden h-full">
        <CardContent className="p-4">
          <div className="relative">
            <ProductContent />
          </div>
          
          <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="w-full mt-2" size="sm">
                View Details
              </Button>
            </DialogTrigger>
            <ProductDetailDialog product={product} onAddToCart={onAddToCart} />
          </Dialog>
        </CardContent>
      </Card>
    </motion.div>
  );
};

const ProductDetailDialog: React.FC<{
  product: Product;
  onAddToCart: (quantity: number) => void;
}> = ({ product, onAddToCart }) => {
  const [quantity, setQuantity] = useState(1);

  const handleAddToCart = () => {
    onAddToCart(quantity);
    setQuantity(1);
  };

  return (
    <DialogContent className="max-w-md">
      <DialogHeader>
        <DialogTitle>{product.name}</DialogTitle>
        <DialogDescription>
          Product Details and Order Options
        </DialogDescription>
      </DialogHeader>
      
      <div className="space-y-4">
        <div className="aspect-square">
          <ImageWithFallback
            src={product.image_url}
            alt={product.name}
            className="w-full h-full object-cover rounded-lg"
          />
        </div>

        <div>
          <p className="text-gray-600 mb-4">{product.description}</p>
          
          <div className="flex items-center justify-between mb-4">
            <span className="text-2xl" style={{ color: '#D2691E' }}>
              ${Number(product.price).toFixed(2)}
            </span>
            
            <div className="flex items-center gap-1">
              <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
              <span className="text-sm text-gray-600">4.5 (120 reviews)</span>
            </div>
          </div>

          <div className="flex items-center gap-2 mb-4 text-sm text-gray-600">
            <Clock className="w-4 h-4" />
            <span>Preparation time: 5-10 minutes</span>
          </div>

          {product.is_available ? (
            <div className="space-y-4">
              <div className="flex items-center justify-center gap-4">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                >
                  <Minus className="h-4 w-4" />
                </Button>
                
                <span className="text-xl w-12 text-center">{quantity}</span>
                
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setQuantity(quantity + 1)}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>

              <Button
                className="w-full"
                onClick={handleAddToCart}
                style={{ backgroundColor: '#8B4513' }}
              >
                Add {quantity} to Cart - ${(product.price * quantity).toFixed(2)}
              </Button>
            </div>
          ) : (
            <Badge variant="secondary" className="w-full justify-center bg-red-100 text-red-700">
              Currently Not Available
            </Badge>
          )}
        </div>
      </div>
    </DialogContent>
  );
};