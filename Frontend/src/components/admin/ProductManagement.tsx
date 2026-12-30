import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Edit, Trash2, Search, Filter, Eye, EyeOff } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Badge } from '../ui/badge';
import { Switch } from '../ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { ImageWithFallback } from '../figma/ImageWithFallback';
import { Product, Category } from '../../types/database';
import { apiService } from '../../services/api';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import { toast } from 'sonner';

export const ProductManagement: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [productsData, categoriesData] = await Promise.all([
        apiService.getProducts(),
        apiService.getCategories()
      ]);
      
      setProducts(productsData);
      setCategories(categoriesData);
    } catch (error) {
      console.error('Failed to load data:', error);
      toast.error('Failed to load data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setIsDialogOpen(true);
  };

  const handleDelete = async (productId: number) => {
    if (confirm('Are you sure you want to delete this product?')) {
      try {
        await apiService.deleteProduct(productId);
        toast.success('Product deleted successfully');
        await loadData();
      } catch (error) {
        console.error('Failed to delete product:', error);
        toast.error('Failed to delete product');
      }
    }
  };

  const handleToggleAvailability = async (productId: number, isAvailable: boolean) => {
    try {
      await apiService.updateProductAvailability(productId, isAvailable);
      toast.success('Product status updated');
      await loadData();
    } catch (error) {
      console.error('Failed to update product status:', error);
      toast.error('Failed to update product status');
    }
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = !searchQuery || 
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = selectedCategory === 'all' || 
      product.category.toString() === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  if (isLoading) {
    return <LoadingSpinner text="Loading products..." />;
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="cafe-product-management"
    >
      {/* Header */}
      <div className="cafe-product-heading">
        <div>
          <h2 className="text-2xl mb-2" style={{ color: '#8B4513' }}>
            Products
          </h2>
          <p className="text-gray-600">Add and edit café products</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button 
              className="flex items-center gap-2"
              style={{ backgroundColor: '#8B4513' }}
              onClick={() => setEditingProduct(null)}
            >
              <Plus className="w-4 h-4" />
              Add New Product
            </Button>
          </DialogTrigger>
          <ProductFormDialog
            product={editingProduct}
            categories={categories}
            onSave={async (product) => {
              try {
                if (editingProduct) {
                  await apiService.updateProduct(editingProduct.id, product);
                  toast.success('Product updated successfully');
                } else {
                  await apiService.createProduct(product);
                  toast.success('Product added successfully');
                }
                setIsDialogOpen(false);
                setEditingProduct(null);
                await loadData();
              } catch (error) {
                console.error('Failed to save product:', error);
                toast.error('Failed to save product');
              }
            }}
            onCancel={() => {
              setIsDialogOpen(false);
              setEditingProduct(null);
            }}
          />
        </Dialog>
      </div>

      {/* Filters */}
      <Card className="cafe-filter-panel">
        <CardContent className="p-4">
          <div className="cafe-filter-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Filter by category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map(category => (
                  <SelectItem key={category.id} value={category.id.toString()}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="cafe-product-stats">
        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <p className="text-2xl" style={{ color: '#8B4513' }}>
                {products.length}
              </p>
              <p className="text-sm text-gray-600">Total Products</p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <p className="text-2xl" style={{ color: '#D2691E' }}>
                {products.filter(p => p.is_available).length}
              </p>
              <p className="text-sm text-gray-600">Available Products</p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <p className="text-2xl text-red-600">
                {products.filter(p => !p.is_available).length}
              </p>
              <p className="text-sm text-gray-600">Unavailable Products</p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <p className="text-2xl" style={{ color: '#8B4513' }}>
                {categories.length}
              </p>
              <p className="text-sm text-gray-600">Categories</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Products Table */}
      <Card className="cafe-products-panel">
        <CardHeader>
          <CardTitle>Product List ({filteredProducts.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {filteredProducts.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">No products to display</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table className="cafe-products-table">
                <TableHeader>
                  <TableRow>
                    <TableHead>Image</TableHead>
                    <TableHead>Product Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredProducts.map((product) => (
                    <TableRow key={product.id}>
                      <TableCell>
                        <ImageWithFallback
                          src={product.image_url}
                          alt={product.name}
                          className="w-12 h-12 object-cover rounded-lg"
                        />
                      </TableCell>
                      <TableCell>
                        <div className="cafe-product-info">
                          <p className="font-medium">{product.name}</p>
                          <p className="text-sm text-gray-600 line-clamp-1">
                            {product.description}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {categories.find(c => c.id === product.category)?.name || 'Unspecified'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <span style={{ color: '#D2691E' }}>
                          SAR {Number(product.price).toFixed(2)}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={product.is_available}
                            onCheckedChange={(checked) => 
                              handleToggleAvailability(product.id, checked)
                            }
                          />
                          <Badge 
                            variant={product.is_available ? "default" : "secondary"}
                            className={product.is_available ? 
                              "bg-green-100 text-green-800" : 
                              "bg-red-100 text-red-800"
                            }
                          >
                            {product.is_available ? (
                              <>
                                <Eye className="w-3 h-3 mr-1" />
                                Available
                              </>
                            ) : (
                              <>
                                <EyeOff className="w-3 h-3 mr-1" />
                                Unavailable
                              </>
                            )}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => handleEdit(product)}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => handleDelete(product.id)}
                            className="text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
};

const ProductFormDialog: React.FC<{
  product: Product | null;
  categories: Category[];
  onSave: (product: Partial<Product>) => void;
  onCancel: () => void;
}> = ({ product, categories, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    name: product?.name || '',
    description: product?.description || '',
    price: product?.price || 0,
    image_url: product?.image_url || '',
    is_available: product?.is_available ?? true,
    category: product?.category || categories[0]?.id || 1
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      toast.error('Please enter product name');
      return;
    }
    
    if (!formData.description.trim()) {
      toast.error('Please enter product description');
      return;
    }
    
    if (formData.price <= 0) {
      toast.error('Please enter a valid price');
      return;
    }

    onSave(formData);
  };

  return (
    <DialogContent className="max-w-md">
      <DialogHeader>
        <DialogTitle>
          {product ? 'Edit Product' : 'Add New Product'}
        </DialogTitle>
        <DialogDescription>
          {product ? 'Edit current product information' : 'Add new product to the menu'}
        </DialogDescription>
      </DialogHeader>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="name">Product Name</Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            placeholder="Enter product name"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            placeholder="Enter product description"
            rows={3}
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="price">Price (SAR)</Label>
            <Input
              id="price"
              type="number"
              step="0.01"
              min="0"
              value={formData.price}
              onChange={(e) => setFormData(prev => ({ ...prev, price: parseFloat(e.target.value) || 0 }))}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">الفئة</Label>
            <Select 
              value={formData.category.toString()} 
              onValueChange={(value) => setFormData(prev => ({ ...prev, category: parseInt(value) }))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {categories.map(category => (
                  <SelectItem key={category.id} value={category.id.toString()}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="image_url">رابط الصورة</Label>
          <Input
            id="image_url"
            type="url"
            value={formData.image_url}
            onChange={(e) => setFormData(prev => ({ ...prev, image_url: e.target.value }))}
            placeholder="https://example.com/image.jpg"
          />
        </div>

        <div className="flex items-center space-x-2 space-x-reverse">
          <Switch
            id="is_available"
            checked={formData.is_available}
            onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_available: checked }))}
          />
          <Label htmlFor="is_available">متاح للطلب</Label>
        </div>

        <div className="flex gap-3 pt-4">
          <Button 
            type="submit" 
            className="flex-1"
            style={{ backgroundColor: '#8B4513' }}
          >
            {product ? 'تحديث' : 'إضافة'}
          </Button>
          <Button 
            type="button" 
            variant="outline" 
            className="flex-1"
            onClick={onCancel}
          >
            إلغاء
          </Button>
        </div>
      </form>
    </DialogContent>
  );
};