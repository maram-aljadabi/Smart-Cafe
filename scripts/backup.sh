#!/bin/bash

# Smart Café Backup Script
# سكريبت النسخ الاحتياطي لنظام Smart Café

set -e

# متغيرات البيئة
BACKUP_DIR="/backups/smart-cafe"
APP_DIR="/var/www/smart-cafe"
DATE=$(date +%Y%m%d_%H%M%S)
DB_NAME="smart_cafe"
DB_USER="postgres"

# إنشاء مجلد النسخ الاحتياطي
mkdir -p $BACKUP_DIR

echo "🔄 بدء عملية النسخ الاحتياطي..."

# نسخ احتياطي لقاعدة البيانات
echo "💾 نسخ قاعدة البيانات..."
pg_dump -h localhost -U $DB_USER $DB_NAME > $BACKUP_DIR/db_$DATE.sql

# نسخ احتياطي للملفات
echo "📁 نسخ ملفات التطبيق..."
tar -czf $BACKUP_DIR/files_$DATE.tar.gz -C $APP_DIR .

# نسخ احتياطي للملفات الثابتة
echo "🎨 نسخ الملفات الثابتة..."
tar -czf $BACKUP_DIR/static_$DATE.tar.gz -C $APP_DIR/backend staticfiles

# نسخ احتياطي للملفات الإعلامية
echo "🖼️ نسخ الملفات الإعلامية..."
tar -czf $BACKUP_DIR/media_$DATE.tar.gz -C $APP_DIR/backend media

# إنشاء ملف معلومات النسخة الاحتياطية
echo "📝 إنشاء ملف المعلومات..."
cat > $BACKUP_DIR/backup_info_$DATE.txt << EOF
Smart Café Backup Information
============================
Date: $(date)
Database: $DB_NAME
App Directory: $APP_DIR
Backup Directory: $BACKUP_DIR

Files:
- db_$DATE.sql (Database)
- files_$DATE.tar.gz (Application Files)
- static_$DATE.tar.gz (Static Files)
- media_$DATE.tar.gz (Media Files)

Size:
$(du -h $BACKUP_DIR/*_$DATE.* | tail -4)
EOF

# حذف النسخ القديمة (أكثر من 7 أيام)
echo "🗑️ حذف النسخ القديمة..."
find $BACKUP_DIR -name "*.sql" -mtime +7 -delete
find $BACKUP_DIR -name "*.tar.gz" -mtime +7 -delete
find $BACKUP_DIR -name "backup_info_*.txt" -mtime +7 -delete

# عرض معلومات النسخة الاحتياطية
echo "✅ تم إكمال النسخ الاحتياطي بنجاح!"
echo ""
echo "📊 معلومات النسخة الاحتياطية:"
echo "Date: $(date)"
echo "Database: $DB_NAME"
echo "Backup Directory: $BACKUP_DIR"
echo ""
echo "📁 الملفات المنشأة:"
ls -lh $BACKUP_DIR/*_$DATE.*
echo ""
echo "💾 حجم النسخة الاحتياطية:"
du -sh $BACKUP_DIR
echo ""
echo "🎉 تم إكمال النسخ الاحتياطي بنجاح!"

