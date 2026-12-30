import React from 'react';
import { motion } from 'framer-motion';
import { Coffee, Palette, Type, Layout, Zap } from 'lucide-react';
import { Button } from './button';
import { Input } from './input';
import { Card, CardContent, CardHeader, CardTitle } from './card';
import { Badge } from './badge';
import { Avatar, AvatarFallback } from './avatar';
import { Switch } from './switch';
import { Separator } from './separator';
import { ProductCard } from '../customer/ProductCard';

// Mock product for demonstration
const mockProduct = {
  id: 1,
  name: 'كابتشينو كلاسيكي',
  description: 'قهوة كابتشينو محضرة من أفضل أنواع البن مع الحليب المزبد والرغوة الكريمية',
  price: 25.00,
  image_url: 'https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=400',
  is_available: true,
  category: 1
};

export const DesignSystem: React.FC = () => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-6xl mx-auto p-6 space-y-12"
    >
      {/* Header */}
      <div className="text-center space-y-4">
        <Coffee className="w-16 h-16 mx-auto" style={{ color: '#8B4513' }} />
        <h1 className="text-4xl" style={{ color: '#8B4513' }}>
          دليل التصميم - مقهى ذكي
        </h1>
        <p className="text-xl text-gray-600">
          نظام التصميم المتكامل للمقهى الذكي
        </p>
      </div>

      {/* Color Palette */}
      <section>
        <div className="flex items-center gap-2 mb-6">
          <Palette className="w-6 h-6" style={{ color: '#8B4513' }} />
          <h2 className="text-2xl" style={{ color: '#8B4513' }}>الألوان</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>الألوان الأساسية</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-lg" style={{ backgroundColor: '#8B4513' }}></div>
                <div>
                  <p className="font-medium">البني الداكن</p>
                  <p className="text-sm text-gray-600">#8B4513</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-lg" style={{ backgroundColor: '#D2691E' }}></div>
                <div>
                  <p className="font-medium">الذهبي الكراميلي</p>
                  <p className="text-sm text-gray-600">#D2691E</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-lg border" style={{ backgroundColor: '#fefcf8' }}></div>
                <div>
                  <p className="font-medium">الكريمي الفاتح</p>
                  <p className="text-sm text-gray-600">#fefcf8</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>ألوان الحالة</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-lg bg-green-500"></div>
                <div>
                  <p className="font-medium">نجاح</p>
                  <p className="text-sm text-gray-600">الطلبات المكتملة</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-lg bg-yellow-500"></div>
                <div>
                  <p className="font-medium">انتظار</p>
                  <p className="text-sm text-gray-600">الطلبات في الانتظار</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-lg bg-red-500"></div>
                <div>
                  <p className="font-medium">خطأ</p>
                  <p className="text-sm text-gray-600">الطلبات الملغاة</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>ألوان التدرج</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="h-8 rounded-lg" style={{ background: 'linear-gradient(90deg, #8B4513 0%, #D2691E 100%)' }}></div>
              <p className="text-sm text-gray-600">تدرج القهوة الذهبية</p>
              
              <div className="h-8 rounded-lg" style={{ background: 'linear-gradient(90deg, #fefcf8 0%, #f5f0e8 100%)' }}></div>
              <p className="text-sm text-gray-600">تدرج الكريمي</p>
              
              <div className="h-8 rounded-lg" style={{ background: 'linear-gradient(135deg, #8B4513 0%, #D2691E 50%, #fefcf8 100%)' }}></div>
              <p className="text-sm text-gray-600">تدرج شامل</p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Typography */}
      <section>
        <div className="flex items-center gap-2 mb-6">
          <Type className="w-6 h-6" style={{ color: '#8B4513' }} />
          <h2 className="text-2xl" style={{ color: '#8B4513' }}>الخطوط والنصوص</h2>
        </div>
        
        <Card>
          <CardContent className="p-6 space-y-6">
            <div>
              <h1 className="text-4xl mb-2" style={{ color: '#8B4513' }}>عنوان رئيسي</h1>
              <p className="text-gray-600">text-4xl, font-bold, color: #8B4513</p>
            </div>
            
            <div>
              <h2 className="text-2xl mb-2" style={{ color: '#8B4513' }}>عنوان فرعي</h2>
              <p className="text-gray-600">text-2xl, font-semibold, color: #8B4513</p>
            </div>
            
            <div>
              <h3 className="text-xl mb-2" style={{ color: '#8B4513' }}>عنوان صغير</h3>
              <p className="text-gray-600">text-xl, font-medium, color: #8B4513</p>
            </div>
            
            <div>
              <p className="text-base mb-2">نص عادي - هذا نص توضيحي للمحتوى العادي في التطبيق</p>
              <p className="text-gray-600">text-base, font-normal</p>
            </div>
            
            <div>
              <p className="text-sm mb-2 text-gray-600">نص صغير - للتفاصيل والمعلومات الإضافية</p>
              <p className="text-gray-600">text-sm, color: gray-600</p>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Buttons */}
      <section>
        <div className="flex items-center gap-2 mb-6">
          <Zap className="w-6 h-6" style={{ color: '#8B4513' }} />
          <h2 className="text-2xl" style={{ color: '#8B4513' }}>الأزرار</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>أزرار أساسية</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Button style={{ backgroundColor: '#8B4513' }}>زر أساسي</Button>
                <p className="text-sm text-gray-600">الزر الرئيسي للإجراءات المهمة</p>
              </div>
              
              <div className="space-y-2">
                <Button variant="outline" style={{ borderColor: '#D2691E', color: '#D2691E' }}>
                  زر ثانوي
                </Button>
                <p className="text-sm text-gray-600">للإجراءات الفرعية</p>
              </div>
              
              <div className="space-y-2">
                <Button variant="ghost" style={{ color: '#8B4513' }}>زر شفاف</Button>
                <p className="text-sm text-gray-600">للإجراءات الأقل أهمية</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>حالات الأزرار</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Button disabled style={{ backgroundColor: '#8B4513' }}>زر معطل</Button>
                <p className="text-sm text-gray-600">حالة الزر المعطل</p>
              </div>
              
              <div className="space-y-2">
                <Button size="sm" style={{ backgroundColor: '#D2691E' }}>زر صغير</Button>
                <p className="text-sm text-gray-600">للمساحات الضيقة</p>
              </div>
              
              <div className="space-y-2">
                <Button size="lg" style={{ backgroundColor: '#8B4513' }}>زر كبير</Button>
                <p className="text-sm text-gray-600">للإجراءات الرئيسية</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Form Elements */}
      <section>
        <div className="flex items-center gap-2 mb-6">
          <Layout className="w-6 h-6" style={{ color: '#8B4513' }} />
          <h2 className="text-2xl" style={{ color: '#8B4513' }}>عناصر النماذج</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>حقول الإدخال</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Input placeholder="حقل إدخال عادي" />
              </div>
              
              <div>
                <Input placeholder="حقل إدخال معطل" disabled />
              </div>
              
              <div>
                <Input placeholder="حقل مع خطأ" className="border-red-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>عناصر أخرى</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span>مفتاح التبديل</span>
                <Switch />
              </div>
              
              <div className="flex gap-2">
                <Badge>شارة عادية</Badge>
                <Badge variant="outline">شارة مفرغة</Badge>
                <Badge className="bg-green-100 text-green-800">شارة ملونة</Badge>
              </div>
              
              <div className="flex items-center gap-3">
                <Avatar>
                  <AvatarFallback style={{ backgroundColor: '#8B4513', color: 'white' }}>
                    أح
                  </AvatarFallback>
                </Avatar>
                <span>صورة المستخدم</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Components */}
      <section>
        <div className="flex items-center gap-2 mb-6">
          <Coffee className="w-6 h-6" style={{ color: '#8B4513' }} />
          <h2 className="text-2xl" style={{ color: '#8B4513' }}>المكونات</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>بطاقة المنتج - شبكة</CardTitle>
            </CardHeader>
            <CardContent>
              <ProductCard
                product={mockProduct}
                viewMode="grid"
                onAddToCart={(quantity) => console.log('Added to cart:', quantity)}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>بطاقة المنتج - قائمة</CardTitle>
            </CardHeader>
            <CardContent>
              <ProductCard
                product={mockProduct}
                viewMode="list"
                onAddToCart={(quantity) => console.log('Added to cart:', quantity)}
              />
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Spacing & Layout */}
      <section>
        <div className="flex items-center gap-2 mb-6">
          <Layout className="w-6 h-6" style={{ color: '#8B4513' }} />
          <h2 className="text-2xl" style={{ color: '#8B4513' }}>المسافات والتخطيط</h2>
        </div>
        
        <Card>
          <CardContent className="p-6">
            <div className="space-y-6">
              <div>
                <h3 className="text-lg mb-4" style={{ color: '#8B4513' }}>نظام المسافات</h3>
                <div className="space-y-2">
                  <div className="flex items-center gap-4">
                    <div className="w-4 h-4 bg-blue-500"></div>
                    <span>space-1 (4px) - مسافة صغيرة جداً</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="w-8 h-4 bg-blue-500"></div>
                    <span>space-2 (8px) - مسافة صغيرة</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-4 bg-blue-500"></div>
                    <span>space-3 (12px) - مسافة متوسطة صغيرة</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-4 bg-blue-500"></div>
                    <span>space-4 (16px) - مسافة متوسطة</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="w-24 h-4 bg-blue-500"></div>
                    <span>space-6 (24px) - مسافة كبيرة</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="w-32 h-4 bg-blue-500"></div>
                    <span>space-8 (32px) - مسافة كبيرة جداً</span>
                  </div>
                </div>
              </div>

              <Separator />

              <div>
                <h3 className="text-lg mb-4" style={{ color: '#8B4513' }}>نقاط الكسر المتجاوبة</h3>
                <div className="space-y-2 text-sm">
                  <p><strong>sm:</strong> 640px وما فوق (الهواتف الكبيرة)</p>
                  <p><strong>md:</strong> 768px وما فوق (الأجهزة اللوحية)</p>
                  <p><strong>lg:</strong> 1024px وما فوق (أجهزة الكمبيوتر المحمولة)</p>
                  <p><strong>xl:</strong> 1280px وما فوق (أجهزة سطح المكتب)</p>
                  <p><strong>2xl:</strong> 1536px وما فوق (الشاشات الكبيرة)</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Usage Guidelines */}
      <section className="pb-12">
        <h2 className="text-2xl mb-6" style={{ color: '#8B4513' }}>إرشادات الاستخدام</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-green-700">ما يجب فعله</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm">✅ استخدم الألوان الأساسية للعناصر المهمة</p>
              <p className="text-sm">✅ حافظ على التباين المناسب للنصوص</p>
              <p className="text-sm">✅ استخدم المسافات المتسقة</p>
              <p className="text-sm">✅ اجعل التصميم متجاوباً لجميع الأجهزة</p>
              <p className="text-sm">✅ استخدم الرموز المناسبة للسياق</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-red-700">ما يجب تجنبه</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm">❌ لا تستخدم ألوان خارج النظام المحدد</p>
              <p className="text-sm">❌ لا تستخدم أحجام خطوط غير محددة</p>
              <p className="text-sm">❌ لا تكدس العناصر بدون مسافات</p>
              <p className="text-sm">❌ لا تتجاهل الحالات المختلفة للمكونات</p>
              <p className="text-sm">❌ لا تستخدم ألوان منخفضة التباين للنصوص</p>
            </CardContent>
          </Card>
        </div>
      </section>
    </motion.div>
  );
};