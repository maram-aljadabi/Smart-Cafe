# اختبارات واجهة المستخدم - Smart Café

## نظرة عامة

هذا المجلد يحتوي على اختبارات واجهة المستخدم للتطبيق باستخدام Selenium و Playwright.

## المتطلبات

### Selenium (Python)
```bash
pip install -r requirements-ui.txt
```

### Playwright (JavaScript/TypeScript)
```bash
cd Frontend
npm install
npx playwright install
```

## تشغيل الاختبارات

### اختبارات Selenium

```bash
# تشغيل جميع الاختبارات
pytest tests/ui/test_selenium.py -v

# تشغيل اختبار محدد
pytest tests/ui/test_selenium.py::test_homepage_loads -v

# تشغيل مع تقرير HTML
pytest tests/ui/test_selenium.py --html=report.html

# تشغيل متوازي
pytest tests/ui/test_selenium.py -n 4
```

### اختبارات Playwright

```bash
# تشغيل جميع الاختبارات
npm run test:e2e

# تشغيل مع واجهة المستخدم
npm run test:e2e:ui

# تشغيل مع المتصفح مرئي
npm run test:e2e:headed

# تشغيل في وضع التصحيح
npm run test:e2e:debug
```

## الاختبارات المتاحة

### اختبارات Selenium
- `test_homepage_loads`: اختبار تحميل الصفحة الرئيسية
- `test_login_page_elements`: اختبار عناصر صفحة تسجيل الدخول
- `test_menu_page_elements`: اختبار عناصر صفحة القائمة
- `test_pwa_manifest`: اختبار وجود PWA manifest
- `test_responsive_design`: اختبار التصميم المتجاوب
- `test_accessibility_basics`: اختبار أساسيات إمكانية الوصول

### اختبارات Playwright
- `homepage loads successfully`: اختبار تحميل الصفحة الرئيسية
- `login page elements are present`: اختبار عناصر صفحة تسجيل الدخول
- `menu page loads`: اختبار تحميل صفحة القائمة
- `PWA manifest is present`: اختبار وجود PWA manifest
- `responsive design works`: اختبار التصميم المتجاوب
- `accessibility basics`: اختبار أساسيات إمكانية الوصول
- `service worker registration`: اختبار تسجيل service worker
- `offline functionality`: اختبار الوظائف بدون اتصال

## إعداد البيئة

### 1. تشغيل التطبيق

```bash
# Backend
cd backend
python manage.py runserver

# Frontend (في terminal منفصل)
cd frontend
npm run dev
```

### 2. تشغيل الاختبارات

```bash
# Selenium
pytest tests/ui/test_selenium.py -v

# Playwright
npm run test:e2e
```

## استكشاف الأخطاء

### مشاكل شائعة

1. **خطأ في ChromeDriver**: تأكد من تثبيت ChromeDriver الصحيح
2. **خطأ في الاتصال**: تأكد من تشغيل التطبيق على localhost:3000
3. **خطأ في Playwright**: تأكد من تثبيت المتصفحات

### حلول

```bash
# إعادة تثبيت ChromeDriver
pip install --upgrade webdriver-manager

# إعادة تثبيت Playwright
npx playwright install --force

# تنظيف cache
pytest --cache-clear
```

## إضافة اختبارات جديدة

### Selenium
```python
def test_new_feature(driver):
    """اختبار ميزة جديدة"""
    driver.get("http://localhost:3000/new-feature")
    # اختباراتك هنا
    assert True
```

### Playwright
```typescript
test('new feature test', async ({ page }) => {
  await page.goto('/new-feature');
  // اختباراتك هنا
  await expect(page.locator('selector')).toBeVisible();
});
```

## التقارير

### Selenium
- HTML Report: `pytest --html=report.html`
- Coverage Report: `pytest --cov=src`

### Playwright
- HTML Report: `npx playwright show-report`
- Screenshots: `test-results/`
- Videos: `test-results/`

## أفضل الممارسات

1. **استخدم data-testid**: أضف `data-testid` للعناصر المهمة
2. **انتظر العناصر**: استخدم `WebDriverWait` و `page.waitForSelector`
3. **اختبارات مستقلة**: تأكد من أن كل اختبار مستقل
4. **تنظيف البيانات**: نظف البيانات بعد كل اختبار
5. **أسماء وصفية**: استخدم أسماء وصفية للاختبارات
