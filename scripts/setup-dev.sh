#!/bin/bash

# Smart Café Development Setup Script
# هذا السكريبت يقوم بإعداد بيئة التطوير

set -e

echo "🚀 بدء إعداد بيئة التطوير لـ Smart Café..."

# التحقق من وجود Python
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 غير مثبت. يرجى تثبيت Python 3.8+ أولاً"
    exit 1
fi

# التحقق من وجود Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js غير مثبت. يرجى تثبيت Node.js 18+ أولاً"
    exit 1
fi

# التحقق من وجود Git
if ! command -v git &> /dev/null; then
    echo "❌ Git غير مثبت. يرجى تثبيت Git أولاً"
    exit 1
fi

echo "✅ تم التحقق من المتطلبات الأساسية"

# إنشاء مجلدات إضافية
echo "📁 إنشاء المجلدات المطلوبة..."
mkdir -p logs
mkdir -p backend/media
mkdir -p backend/staticfiles

# إعداد Backend
echo "🐍 إعداد Backend..."
cd backend

# إنشاء البيئة الافتراضية
if [ ! -d "venv" ]; then
    echo "إنشاء البيئة الافتراضية..."
    python3 -m venv venv
fi

# تفعيل البيئة الافتراضية
echo "تفعيل البيئة الافتراضية..."
source venv/bin/activate

# تثبيت المتطلبات
echo "تثبيت متطلبات Python..."
pip install --upgrade pip
pip install -r requirements.txt

# نسخ ملف البيئة
if [ ! -f ".env" ]; then
    echo "إنشاء ملف .env..."
    cp ../env.example .env
    echo "⚠️  يرجى تعديل ملف .env حسب الحاجة"
fi

# تشغيل migrations
echo "تشغيل migrations..."
python manage.py migrate

# إنشاء superuser إذا لم يكن موجوداً
echo "إنشاء superuser..."
python manage.py shell -c "
from authentication.models import User
if not User.objects.filter(is_superuser=True).exists():
    User.objects.create_superuser('admin', 'admin@example.com', 'admin123')
    print('تم إنشاء superuser: admin/admin123')
else:
    print('Superuser موجود بالفعل')
"

# تحميل البيانات التجريبية
echo "تحميل البيانات التجريبية..."
python manage.py loaddata fixtures/initial_data.json 2>/dev/null || echo "لا توجد بيانات تجريبية"

cd ..

# إعداد Frontend
echo "⚛️  إعداد Frontend..."
cd frontend

# تثبيت التبعيات
echo "تثبيت تبعيات Node.js..."
npm install

# نسخ ملف البيئة
if [ ! -f ".env" ]; then
    echo "إنشاء ملف .env للـ frontend..."
    echo "VITE_API_BASE_URL=http://localhost:8000/api" > .env
fi

cd ..

# إنشاء ملفات إضافية
echo "📝 إنشاء ملفات إضافية..."

# إنشاء ملف .gitignore إذا لم يكن موجوداً
if [ ! -f ".gitignore" ]; then
    cat > .gitignore << EOF
# Python
__pycache__/
*.py[cod]
*$py.class
*.so
.Python
env/
venv/
ENV/
env.bak/
venv.bak/
.pytest_cache/

# Django
*.log
local_settings.py
db.sqlite3
db.sqlite3-journal
media/
staticfiles/

# Node.js
node_modules/
npm-debug.log*
yarn-debug.log*
yarn-error.log*
.pnpm-debug.log*

# Build outputs
dist/
build/

# Environment variables
.env
.env.local
.env.development.local
.env.test.local
.env.production.local

# IDE
.vscode/
.idea/
*.swp
*.swo

# OS
.DS_Store
Thumbs.db

# Logs
logs/
*.log
EOF
fi

echo "✅ تم إعداد بيئة التطوير بنجاح!"
echo ""
echo "📋 الخطوات التالية:"
echo "1. تعديل ملف backend/.env حسب الحاجة"
echo "2. تشغيل Backend: cd backend && source venv/bin/activate && python manage.py runserver"
echo "3. تشغيل Frontend: cd frontend && npm run dev"
echo "4. زيارة http://localhost:3000 للتطبيق"
echo "5. زيارة http://localhost:8000/admin للإدارة"
echo ""
echo "🔑 بيانات الدخول الافتراضية:"
echo "Username: admin"
echo "Password: admin123"
echo ""
echo "🎉 استمتع بالتطوير!"

