import React, { useState } from 'react';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Badge } from '../ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Switch } from '../ui/switch';
import { Label } from '../ui/label';
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Coffee,
  Image as ImageIcon,
  Save,
  X,
  Eye,
  EyeOff,
  Filter,
  DollarSign
} from 'lucide-react';
import { MenuItem } from '../../App';

interface MenuManagementProps {
  menuItems: MenuItem[];
  onUpdateMenuItem: (itemId: string, updates: Partial<MenuItem>) => void;
  onAddMenuItem: (item: Omit<MenuItem, 'id'>) => void;
  onDeleteMenuItem: (itemId: string) => void;
}

interface MenuItemForm {
  name: string;
  description: string;
  category: MenuItem['category'];
  basePrice: string;
  image: string;
  available: boolean;
  sizes: {
    small: string;
    medium: string;
    large: string;
  };
}

export function MenuManagement({ 
  menuItems, 
  onUpdateMenuItem, 
  onAddMenuItem, 
  onDeleteMenuItem 
}: MenuManagementProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | MenuItem['category']>('all');
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [formData, setFormData] = useState<MenuItemForm>({
    name: '',
    description: '',
    category: 'hot',
    basePrice: '',
    image: '',
    available: true,
    sizes: {
      small: '',
      medium: '',
      large: ''
    }
  });

  const categories = [
    { value: 'hot', label: 'Hot Drinks', color: 'category-hot' },
    { value: 'cold', label: 'Cold Drinks', color: 'category-cold' },
    { value: 'ice-blended', label: 'Ice Blended', color: 'category-ice-blended' },
    { value: 'desserts', label: 'Desserts', color: 'category-desserts' },
    { value: 'juices', label: 'Juices', color: 'category-juices' }
  ];

  const filteredItems = menuItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || item.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      category: 'hot',
      basePrice: '',
      image: '',
      available: true,
      sizes: {
        small: '',
        medium: '',
        large: ''
      }
    });
  };

  const openAddDialog = () => {
    resetForm();
    setEditingItem(null);
    setIsAddingNew(true);
  };

  const openEditDialog = (item: MenuItem) => {
    setFormData({
      name: item.name,
      description: item.description,
      category: item.category,
      basePrice: item.basePrice.toString(),
      image: item.image,
      available: item.available,
      sizes: {
        small: item.sizes.small.toString(),
        medium: item.sizes.medium.toString(),
        large: item.sizes.large.toString()
      }
    });
    setEditingItem(item);
    setIsAddingNew(false);
  };

  const handleSave = () => {
    const itemData = {
      name: formData.name.trim(),
      description: formData.description.trim(),
      category: formData.category,
      basePrice: parseFloat(formData.basePrice) || 0,
      image: formData.image.trim() || 'https://images.unsplash.com/photo-1541167760496-1628856ab772?q=80&w=400',
      available: formData.available,
      sizes: {
        small: parseFloat(formData.sizes.small) || 0,
        medium: parseFloat(formData.sizes.medium) || 0,
        large: parseFloat(formData.sizes.large) || 0
      }
    };

    if (editingItem) {
      onUpdateMenuItem(editingItem.id, itemData);
    } else {
      onAddMenuItem(itemData);
    }

    closeDialog();
  };

  const closeDialog = () => {
    setEditingItem(null);
    setIsAddingNew(false);
    resetForm();
  };

  const handleDelete = (itemId: string) => {
    if (window.confirm('Are you sure you want to delete this menu item?')) {
      onDeleteMenuItem(itemId);
    }
  };

  const getCategoryStats = () => {
    return categories.map(category => ({
      ...category,
      count: menuItems.filter(item => item.category === category.value).length,
      available: menuItems.filter(item => item.category === category.value && item.available).length
    }));
  };

  const stats = getCategoryStats();

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Category Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {stats.map((category) => (
          <Card key={category.value} className="cafe-card">
            <CardContent className="p-4">
              <div className="text-center">
                <div className={`w-8 h-8 rounded-full mx-auto mb-2 flex items-center justify-center ${category.color}`}>
                  <Coffee className="w-4 h-4" />
                </div>
                <h3 className="text-sm text-muted-foreground mb-1">{category.label}</h3>
                <div className="text-2xl text-foreground">{category.count}</div>
                <div className="text-xs text-success">{category.available} available</div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="cafe-card">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-foreground">
              <Coffee className="w-5 h-5 text-primary" />
              Menu Management
            </CardTitle>
            <Dialog open={isAddingNew || !!editingItem} onOpenChange={closeDialog}>
              <DialogTrigger asChild>
                <Button onClick={openAddDialog} className="bg-primary hover:bg-primary/90 text-primary-foreground touch-target shadow-cafe hover:shadow-cafe-lg transition-all">
                  <Plus className="w-4 h-4 mr-2" />
                  Add New Item
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl bg-card border-border">
                <DialogHeader>
                  <DialogTitle className="text-foreground">
                    {editingItem ? 'Edit Menu Item' : 'Add New Menu Item'}
                  </DialogTitle>
                </DialogHeader>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="name" className="text-foreground">Item Name *</Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                        placeholder="e.g., Cappuccino"
                        className="bg-input-background border-border focus:border-primary focus:ring-2 focus:ring-primary/20"
                      />
                    </div>

                    <div>
                      <Label htmlFor="description" className="text-foreground">Description *</Label>
                      <Textarea
                        id="description"
                        value={formData.description}
                        onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                        placeholder="Describe the item..."
                        rows={3}
                        className="bg-input-background border-border focus:border-primary focus:ring-2 focus:ring-primary/20"
                      />
                    </div>

                    <div>
                      <Label htmlFor="category" className="text-foreground">Category *</Label>
                      <Select 
                        value={formData.category} 
                        onValueChange={(value: MenuItem['category']) => 
                          setFormData(prev => ({ ...prev, category: value }))
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map((category) => (
                            <SelectItem key={category.value} value={category.value}>
                              {category.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="image" className="text-foreground">Image URL</Label>
                      <Input
                        id="image"
                        value={formData.image}
                        onChange={(e) => setFormData(prev => ({ ...prev, image: e.target.value }))}
                        placeholder="https://example.com/image.jpg"
                        className="bg-input-background border-border focus:border-primary focus:ring-2 focus:ring-primary/20"
                      />
                    </div>

                    <div className="flex items-center space-x-2">
                      <Switch
                        id="available"
                        checked={formData.available}
                        onCheckedChange={(checked) => 
                          setFormData(prev => ({ ...prev, available: checked }))
                        }
                      />
                      <Label htmlFor="available" className="text-foreground">Available for orders</Label>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <Label className="text-foreground">Pricing (SAR)</Label>
                      <div className="space-y-3 mt-2">
                        <div>
                          <Label htmlFor="small" className="text-sm text-muted-foreground">Small</Label>
                          <Input
                            id="small"
                            type="number"
                            value={formData.sizes.small}
                            onChange={(e) => setFormData(prev => ({ 
                              ...prev, 
                              sizes: { ...prev.sizes, small: e.target.value }
                            }))}
                            placeholder="15"
                            className="bg-input-background border-border focus:border-primary focus:ring-2 focus:ring-primary/20"
                          />
                        </div>
                        <div>
                          <Label htmlFor="medium" className="text-sm text-muted-foreground">Medium</Label>
                          <Input
                            id="medium"
                            type="number"
                            value={formData.sizes.medium}
                            onChange={(e) => setFormData(prev => ({ 
                              ...prev, 
                              sizes: { ...prev.sizes, medium: e.target.value }
                            }))}
                            placeholder="20"
                            className="bg-input-background border-border focus:border-primary focus:ring-2 focus:ring-primary/20"
                          />
                        </div>
                        <div>
                          <Label htmlFor="large" className="text-sm text-muted-foreground">Large</Label>
                          <Input
                            id="large"
                            type="number"
                            value={formData.sizes.large}
                            onChange={(e) => setFormData(prev => ({ 
                              ...prev, 
                              sizes: { ...prev.sizes, large: e.target.value }
                            }))}
                            placeholder="25"
                            className="bg-input-background border-border focus:border-primary focus:ring-2 focus:ring-primary/20"
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="basePrice" className="text-foreground">Base Price (SAR) *</Label>
                      <Input
                        id="basePrice"
                        type="number"
                        value={formData.basePrice}
                        onChange={(e) => setFormData(prev => ({ ...prev, basePrice: e.target.value }))}
                        placeholder="20"
                        className="bg-input-background border-border focus:border-primary focus:ring-2 focus:ring-primary/20"
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        Used for display purposes. Usually the medium price.
                      </p>
                    </div>

                    {formData.image && (
                      <div>
                        <Label className="text-foreground">Preview</Label>
                        <img 
                          src={formData.image} 
                          alt="Preview"
                          className="w-32 h-32 object-cover rounded-lg border border-border mt-2 shadow-cafe"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.src = 'https://images.unsplash.com/photo-1541167760496-1628856ab772?q=80&w=400';
                          }}
                        />
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-border">
                  <Button variant="outline" onClick={closeDialog} className="touch-target">
                    <X className="w-4 h-4 mr-2" />
                    Cancel
                  </Button>
                  <Button 
                    onClick={handleSave}
                    disabled={!formData.name.trim() || !formData.description.trim() || !formData.basePrice}
                    className="bg-primary hover:bg-primary/90 text-primary-foreground touch-target"
                  >
                    <Save className="w-4 h-4 mr-2" />
                    {editingItem ? 'Update Item' : 'Add Item'}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>

        <CardContent>
          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search menu items..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-input-background border-border focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>
            
            <Select value={categoryFilter} onValueChange={(value: any) => setCategoryFilter(value)}>
              <SelectTrigger className="w-full sm:w-48">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Filter by category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category.value} value={category.value}>
                    {category.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Menu Items Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map((item) => (
              <Card key={item.id} className="cafe-card overflow-hidden">
                <div className="relative">
                  <img 
                    src={item.image} 
                    alt={item.name}
                    className="w-full h-48 object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = 'https://images.unsplash.com/photo-1541167760496-1628856ab772?q=80&w=400';
                    }}
                  />
                  <div className="absolute top-2 right-2">
                    <Badge 
                      variant={item.available ? 'secondary' : 'destructive'}
                      className={
                        item.available 
                          ? 'bg-success/10 text-success border-success/20' 
                          : 'bg-destructive/10 text-destructive border-destructive/20'
                      }
                    >
                      {item.available ? 'Available' : 'Unavailable'}
                    </Badge>
                  </div>
                  <div className="absolute top-2 left-2">
                    <Badge 
                      variant="outline" 
                      className={`${categories.find(c => c.value === item.category)?.color} border-0`}
                    >
                      {categories.find(c => c.value === item.category)?.label}
                    </Badge>
                  </div>
                </div>
                
                <CardContent className="p-4">
                  <div className="space-y-3">
                    <div>
                      <h3 className="text-lg text-foreground">{item.name}</h3>
                      <p className="text-sm text-muted-foreground line-clamp-2">{item.description}</p>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <DollarSign className="w-4 h-4 text-primary" />
                        <span className="text-lg text-foreground">{item.basePrice} SAR</span>
                      </div>
                    </div>

                    <div className="text-xs text-muted-foreground bg-secondary p-2 rounded">
                      Sizes: {item.sizes.small} • {item.sizes.medium} • {item.sizes.large} SAR
                    </div>
                    
                    <div className="flex items-center gap-2 pt-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => openEditDialog(item)}
                        className="flex-1 touch-target"
                      >
                        <Edit className="w-4 h-4 mr-1" />
                        Edit
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleDelete(item.id)}
                        className="text-destructive hover:text-destructive hover:bg-destructive/10 touch-target"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onUpdateMenuItem(item.id, { available: !item.available })}
                        className={`touch-target ${item.available ? 'text-warning hover:bg-warning/10' : 'text-success hover:bg-success/10'}`}
                      >
                        {item.available ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {filteredItems.length === 0 && (
            <div className="text-center py-12 animate-fade-in-up">
              <Coffee className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg text-foreground mb-2">No menu items found</h3>
              <p className="text-muted-foreground mb-4">
                {searchTerm || categoryFilter !== 'all' 
                  ? 'Try adjusting your search or filter criteria'
                  : 'Start by adding your first menu item'
                }
              </p>
              {!searchTerm && categoryFilter === 'all' && (
                <Button onClick={openAddDialog} className="bg-primary hover:bg-primary/90 text-primary-foreground touch-target">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Your First Item
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}