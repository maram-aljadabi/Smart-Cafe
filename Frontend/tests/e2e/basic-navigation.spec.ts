// اختبارات أساسية للتنقل في التطبيق
import { test, expect } from '@playwright/test';

test.describe('Basic Navigation Tests', () => {
  test('homepage loads successfully', async ({ page }) => {
    await page.goto('/');
    
    // التحقق من تحميل الصفحة
    await expect(page).toHaveTitle(/Smart Café|Smart/);
    
    // التحقق من وجود عناصر أساسية
    const pageContent = await page.textContent('body');
    expect(pageContent).toContain('Smart');
  });

  test('login page elements are present', async ({ page }) => {
    await page.goto('/login');
    
    // البحث عن حقول الإدخال
    const inputFields = page.locator('input');
    await expect(inputFields).toHaveCount.greaterThanOrEqual(2);
    
    // البحث عن أزرار
    const buttons = page.locator('button');
    await expect(buttons).toHaveCount.greaterThanOrEqual(1);
  });

  test('menu page loads', async ({ page }) => {
    await page.goto('/?screen=menu');
    
    // التحقق من وجود محتوى القائمة
    const pageContent = await page.textContent('body');
    const menuKeywords = ['menu', 'product', 'coffee', 'drink', 'food', 'قائمة', 'منتج'];
    const foundKeywords = menuKeywords.filter(keyword => 
      pageContent?.toLowerCase().includes(keyword.toLowerCase())
    );
    expect(foundKeywords.length).toBeGreaterThan(0);
  });

  test('PWA manifest is present', async ({ page }) => {
    await page.goto('/');
    
    // التحقق من وجود manifest
    const manifestLink = page.locator('link[rel="manifest"]');
    await expect(manifestLink).toBeAttached();
    
    // التحقق من وجود service worker
    const swRegistered = await page.evaluate(() => {
      return 'serviceWorker' in navigator;
    });
    expect(swRegistered).toBe(true);
  });

  test('responsive design works', async ({ page }) => {
    // اختبار دقة شاشة سطح المكتب
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // اختبار دقة شاشة الهاتف
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // اختبار دقة شاشة متوسطة
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // التحقق من أن الصفحة لا تزال قابلة للقراءة
    const pageContent = await page.textContent('body');
    expect(pageContent?.length).toBeGreaterThan(1000);
  });

  test('accessibility basics', async ({ page }) => {
    await page.goto('/');
    
    // التحقق من وجود عناوين
    const headings = page.locator('h1, h2, h3');
    await expect(headings).toHaveCount.greaterThanOrEqual(1);
    
    // التحقق من وجود أزرار قابلة للنقر
    const buttons = page.locator('button, [role="button"]');
    await expect(buttons).toHaveCount.greaterThanOrEqual(1);
    
    // التحقق من وجود روابط
    const links = page.locator('a[href]');
    await expect(links).toHaveCount.greaterThanOrEqual(1);
  });

  test('service worker registration', async ({ page }) => {
    await page.goto('/');
    
    // انتظار تسجيل service worker
    await page.waitForFunction(() => {
      return navigator.serviceWorker.getRegistrations().then(registrations => {
        return registrations.length > 0;
      });
    }, { timeout: 10000 });
    
    // التحقق من تسجيل service worker
    const swRegistrations = await page.evaluate(() => {
      return navigator.serviceWorker.getRegistrations();
    });
    expect(swRegistrations.length).toBeGreaterThan(0);
  });

  test('offline functionality', async ({ page }) => {
    await page.goto('/');
    
    // انتظار تحميل الصفحة
    await page.waitForLoadState('networkidle');
    
    // قطع الاتصال بالإنترنت
    await page.context().setOffline(true);
    
    // محاولة الانتقال لصفحة أخرى
    await page.goto('/?screen=menu');
    
    // التحقق من أن الصفحة لا تزال تعمل (من cache)
    const pageContent = await page.textContent('body');
    expect(pageContent?.length).toBeGreaterThan(100);
    
    // إعادة الاتصال بالإنترنت
    await page.context().setOffline(false);
  });
});
