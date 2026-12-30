#!/bin/bash

# Smart Café Deployment Script
# هذا السكريبت يقوم بنشر التطبيق

set -e

echo "🚀 بدء نشر Smart Café..."

# متغيرات البيئة
ENVIRONMENT=${1:-production}
BACKUP_DIR="/backups/smart-cafe"
APP_DIR="/var/www/smart-cafe"
SERVICE_NAME="smart-cafe"

# التحقق من الصلاحيات
if [ "$EUID" -ne 0 ]; then
    echo "❌ يرجى تشغيل السكريبت كـ root أو باستخدام sudo"
    exit 1
fi

echo "📋 إعدادات النشر:"
echo "Environment: $ENVIRONMENT"
echo "App Directory: $APP_DIR"
echo "Backup Directory: $BACKUP_DIR"

# إنشاء نسخة احتياطية
echo "💾 إنشاء نسخة احتياطية..."
mkdir -p $BACKUP_DIR
BACKUP_FILE="$BACKUP_DIR/backup-$(date +%Y%m%d-%H%M%S).tar.gz"

if [ -d "$APP_DIR" ]; then
    tar -czf "$BACKUP_FILE" -C "$APP_DIR" .
    echo "✅ تم إنشاء النسخة الاحتياطية: $BACKUP_FILE"
else
    echo "⚠️  مجلد التطبيق غير موجود، سيتم إنشاؤه"
fi

# إنشاء مجلد التطبيق
echo "📁 إعداد مجلد التطبيق..."
mkdir -p $APP_DIR
cd $APP_DIR

# نسخ الكود
echo "📥 نسخ الكود..."
if [ -d ".git" ]; then
    git pull origin main
else
    git clone <repository-url> .
fi

# إعداد Backend
echo "🐍 إعداد Backend..."
cd backend

# إنشاء البيئة الافتراضية
if [ ! -d "venv" ]; then
    python3 -m venv venv
fi

# تفعيل البيئة الافتراضية
source venv/bin/activate

# تثبيت المتطلبات
pip install --upgrade pip
pip install -r requirements.txt

# إعداد متغيرات البيئة
if [ ! -f ".env" ]; then
    cp ../env.example .env
    echo "⚠️  يرجى تعديل ملف .env للإنتاج"
fi

# تشغيل migrations
python manage.py migrate

# جمع الملفات الثابتة
python manage.py collectstatic --noinput

# إنشاء superuser إذا لم يكن موجوداً
python manage.py shell -c "
from authentication.models import User
if not User.objects.filter(is_superuser=True).exists():
    User.objects.create_superuser('admin', 'admin@example.com', 'admin123')
    print('تم إنشاء superuser')
"

cd ..

# إعداد Frontend
echo "⚛️  إعداد Frontend..."
cd frontend

# تثبيت التبعيات
npm ci --only=production

# بناء التطبيق
npm run build

cd ..

# إعداد Nginx
echo "🌐 إعداد Nginx..."
if [ ! -f "/etc/nginx/sites-available/smart-cafe" ]; then
    cat > /etc/nginx/sites-available/smart-cafe << EOF
server {
    listen 80;
    server_name your-domain.com;
    root $APP_DIR/frontend/dist;
    index index.html;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;

    # Handle client-side routing
    location / {
        try_files \$uri \$uri/ /index.html;
    }

    # API proxy
    location /api/ {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }

    # Static files
    location /static/ {
        alias $APP_DIR/backend/staticfiles/;
    }

    # Media files
    location /media/ {
        alias $APP_DIR/backend/media/;
    }
}
EOF
fi

# تفعيل الموقع
ln -sf /etc/nginx/sites-available/smart-cafe /etc/nginx/sites-enabled/
nginx -t && systemctl reload nginx

# إعداد Systemd Service
echo "⚙️  إعداد Systemd Service..."
cat > /etc/systemd/system/smart-cafe.service << EOF
[Unit]
Description=Smart Cafe Backend
After=network.target

[Service]
Type=exec
User=www-data
Group=www-data
WorkingDirectory=$APP_DIR/backend
Environment=PATH=$APP_DIR/backend/venv/bin
ExecStart=$APP_DIR/backend/venv/bin/gunicorn --config gunicorn.conf.py smart_cafe.wsgi:application
ExecReload=/bin/kill -s HUP \$MAINPID
Restart=always

[Install]
WantedBy=multi-user.target
EOF

# إعداد Gunicorn
if [ ! -f "$APP_DIR/backend/gunicorn.conf.py" ]; then
    cat > $APP_DIR/backend/gunicorn.conf.py << EOF
bind = "127.0.0.1:8000"
workers = 3
worker_class = "sync"
worker_connections = 1000
max_requests = 1000
max_requests_jitter = 100
timeout = 30
keepalive = 2
EOF
fi

# تفعيل الخدمة
systemctl daemon-reload
systemctl enable smart-cafe
systemctl restart smart-cafe

# إعداد SSL (اختياري)
if [ "$ENVIRONMENT" = "production" ]; then
    echo "🔒 إعداد SSL..."
    if command -v certbot &> /dev/null; then
        certbot --nginx -d your-domain.com --non-interactive --agree-tos --email admin@your-domain.com
    else
        echo "⚠️  Certbot غير مثبت، يرجى تثبيته لإعداد SSL"
    fi
fi

# إعداد النسخ الاحتياطي التلقائي
echo "🔄 إعداد النسخ الاحتياطي التلقائي..."
cat > /etc/cron.d/smart-cafe-backup << EOF
# Smart Café Daily Backup
0 2 * * * root $APP_DIR/scripts/backup.sh
EOF

# إنشاء سكريبت النسخ الاحتياطي
mkdir -p $APP_DIR/scripts
cat > $APP_DIR/scripts/backup.sh << 'EOF'
#!/bin/bash
BACKUP_DIR="/backups/smart-cafe"
APP_DIR="/var/www/smart-cafe"
DATE=$(date +%Y%m%d_%H%M%S)

# نسخ احتياطي لقاعدة البيانات
pg_dump smart_cafe > $BACKUP_DIR/db_$DATE.sql

# نسخ احتياطي للملفات
tar -czf $BACKUP_DIR/files_$DATE.tar.gz -C $APP_DIR .

# حذف النسخ القديمة (أكثر من 7 أيام)
find $BACKUP_DIR -name "*.sql" -mtime +7 -delete
find $BACKUP_DIR -name "*.tar.gz" -mtime +7 -delete
EOF

chmod +x $APP_DIR/scripts/backup.sh

# إعداد مراقبة الأداء
echo "📊 إعداد مراقبة الأداء..."
if command -v htop &> /dev/null; then
    echo "✅ htop متوفر لمراقبة الأداء"
fi

# اختبار التطبيق
echo "🧪 اختبار التطبيق..."
sleep 5
if curl -f http://localhost/health > /dev/null 2>&1; then
    echo "✅ التطبيق يعمل بشكل صحيح"
else
    echo "❌ هناك مشكلة في التطبيق"
    systemctl status smart-cafe
    exit 1
fi

echo "✅ تم نشر التطبيق بنجاح!"
echo ""
echo "📋 معلومات النشر:"
echo "URL: http://your-domain.com"
echo "Admin: http://your-domain.com/admin"
echo "Backup Directory: $BACKUP_DIR"
echo ""
echo "🔧 أوامر مفيدة:"
echo "systemctl status smart-cafe    # حالة الخدمة"
echo "systemctl restart smart-cafe   # إعادة تشغيل الخدمة"
echo "systemctl logs smart-cafe      # عرض السجلات"
echo "nginx -t                       # اختبار إعدادات Nginx"
echo ""
echo "🎉 تم النشر بنجاح!"

