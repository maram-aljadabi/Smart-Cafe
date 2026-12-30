#!/bin/bash

# Smart Café Restore Script
# سكريبت استعادة النسخة الاحتياطية لنظام Smart Café

set -e

# متغيرات البيئة
BACKUP_DIR="/backups/smart-cafe"
APP_DIR="/var/www/smart-cafe"
DB_NAME="smart_cafe"
DB_USER="postgres"

# التحقق من وجود النسخة الاحتياطية
if [ $# -eq 0 ]; then
    echo "❌ يرجى تحديد تاريخ النسخة الاحتياطية"
    echo "الاستخدام: $0 YYYYMMDD_HHMMSS"
    echo ""
    echo "النسخ الاحتياطية المتاحة:"
    ls -la $BACKUP_DIR/backup_info_*.txt 2>/dev/null | sed 's/.*backup_info_\(.*\)\.txt/\1/' || echo "لا توجد نسخ احتياطية"
    exit 1
fi

BACKUP_DATE=$1
BACKUP_FILES=(
    "$BACKUP_DIR/db_$BACKUP_DATE.sql"
    "$BACKUP_DIR/files_$BACKUP_DATE.tar.gz"
    "$BACKUP_DIR/static_$BACKUP_DATE.tar.gz"
    "$BACKUP_DIR/media_$BACKUP_DATE.tar.gz"
)

# التحقق من وجود ملفات النسخة الاحتياطية
for file in "${BACKUP_FILES[@]}"; do
    if [ ! -f "$file" ]; then
        echo "❌ ملف النسخة الاحتياطية غير موجود: $file"
        exit 1
    fi
done

echo "🔄 بدء عملية الاستعادة..."
echo "📅 تاريخ النسخة الاحتياطية: $BACKUP_DATE"

# إنشاء نسخة احتياطية من البيانات الحالية
echo "💾 إنشاء نسخة احتياطية من البيانات الحالية..."
CURRENT_BACKUP="$BACKUP_DIR/current_before_restore_$(date +%Y%m%d_%H%M%S)"
mkdir -p $CURRENT_BACKUP

if [ -d "$APP_DIR" ]; then
    tar -czf "$CURRENT_BACKUP/current_files.tar.gz" -C $APP_DIR .
    echo "✅ تم إنشاء نسخة احتياطية من البيانات الحالية"
fi

# إيقاف الخدمات
echo "⏹️ إيقاف الخدمات..."
systemctl stop smart-cafe 2>/dev/null || echo "خدمة smart-cafe غير قيد التشغيل"

# استعادة قاعدة البيانات
echo "🗄️ استعادة قاعدة البيانات..."
psql -h localhost -U $DB_USER -d postgres -c "DROP DATABASE IF EXISTS $DB_NAME;"
psql -h localhost -U $DB_USER -d postgres -c "CREATE DATABASE $DB_NAME;"
psql -h localhost -U $DB_USER -d $DB_NAME < $BACKUP_DIR/db_$BACKUP_DATE.sql

# استعادة ملفات التطبيق
echo "📁 استعادة ملفات التطبيق..."
if [ -d "$APP_DIR" ]; then
    rm -rf $APP_DIR/*
fi
mkdir -p $APP_DIR
tar -xzf $BACKUP_DIR/files_$BACKUP_DATE.tar.gz -C $APP_DIR

# استعادة الملفات الثابتة
echo "🎨 استعادة الملفات الثابتة..."
if [ -d "$APP_DIR/backend/staticfiles" ]; then
    rm -rf $APP_DIR/backend/staticfiles/*
fi
mkdir -p $APP_DIR/backend/staticfiles
tar -xzf $BACKUP_DIR/static_$BACKUP_DATE.tar.gz -C $APP_DIR/backend

# استعادة الملفات الإعلامية
echo "🖼️ استعادة الملفات الإعلامية..."
if [ -d "$APP_DIR/backend/media" ]; then
    rm -rf $APP_DIR/backend/media/*
fi
mkdir -p $APP_DIR/backend/media
tar -xzf $BACKUP_DIR/media_$BACKUP_DATE.tar.gz -C $APP_DIR/backend

# إعداد الصلاحيات
echo "🔐 إعداد الصلاحيات..."
chown -R www-data:www-data $APP_DIR
chmod -R 755 $APP_DIR

# تشغيل migrations
echo "🔄 تشغيل migrations..."
cd $APP_DIR/backend
source venv/bin/activate
python manage.py migrate

# جمع الملفات الثابتة
echo "📦 جمع الملفات الثابتة..."
python manage.py collectstatic --noinput

# إعادة تشغيل الخدمات
echo "▶️ إعادة تشغيل الخدمات..."
systemctl start smart-cafe
systemctl reload nginx

# اختبار التطبيق
echo "🧪 اختبار التطبيق..."
sleep 5
if curl -f http://localhost/health > /dev/null 2>&1; then
    echo "✅ التطبيق يعمل بشكل صحيح"
else
    echo "❌ هناك مشكلة في التطبيق"
    echo "يرجى التحقق من السجلات:"
    echo "systemctl status smart-cafe"
    echo "journalctl -u smart-cafe -f"
fi

echo "✅ تم إكمال الاستعادة بنجاح!"
echo ""
echo "📊 معلومات الاستعادة:"
echo "تاريخ النسخة الاحتياطية: $BACKUP_DATE"
echo "مجلد التطبيق: $APP_DIR"
echo "نسخة احتياطية من البيانات الحالية: $CURRENT_BACKUP"
echo ""
echo "🔧 أوامر مفيدة:"
echo "systemctl status smart-cafe    # حالة الخدمة"
echo "systemctl logs smart-cafe      # عرض السجلات"
echo "nginx -t                       # اختبار إعدادات Nginx"
echo ""
echo "🎉 تم إكمال الاستعادة بنجاح!"

