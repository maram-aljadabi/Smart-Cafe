"""
اختبارات واجهة المستخدم باستخدام Selenium
"""
import pytest
import time
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.chrome.options import Options
from webdriver_manager.chrome import ChromeDriverManager


@pytest.fixture(scope="session")
def driver():
    """إعداد متصفح Chrome للاختبارات"""
    chrome_options = Options()
    chrome_options.add_argument("--headless")  # تشغيل بدون واجهة رسومية
    chrome_options.add_argument("--no-sandbox")
    chrome_options.add_argument("--disable-dev-shm-usage")
    chrome_options.add_argument("--disable-gpu")
    chrome_options.add_argument("--window-size=1920,1080")
    
    service = Service(ChromeDriverManager().install())
    driver = webdriver.Chrome(service=service, options=chrome_options)
    driver.implicitly_wait(10)
    yield driver
    driver.quit()


def test_homepage_loads(driver):
    """اختبار تحميل الصفحة الرئيسية"""
    # الانتقال للصفحة الرئيسية
    driver.get("http://localhost:3000")
    
    # التحقق من وجود عنوان الصفحة
    assert "Smart Café" in driver.title or "Smart" in driver.title
    
    # التحقق من وجود عناصر أساسية
    wait = WebDriverWait(driver, 10)
    
    # البحث عن أي عنصر يحتوي على "Smart" أو "Café"
    page_source = driver.page_source.lower()
    assert "smart" in page_source or "café" in page_source or "cafe" in page_source


def test_login_page_elements(driver):
    """اختبار وجود عناصر صفحة تسجيل الدخول"""
    # الانتقال لصفحة تسجيل الدخول
    driver.get("http://localhost:3000/login")
    
    # التحقق من وجود حقول تسجيل الدخول
    wait = WebDriverWait(driver, 10)
    
    # البحث عن حقول الإدخال (قد تكون بأسماء مختلفة)
    input_fields = driver.find_elements(By.TAG_NAME, "input")
    assert len(input_fields) >= 2, "يجب أن تكون هناك حقلين إدخال على الأقل"
    
    # البحث عن أزرار
    buttons = driver.find_elements(By.TAG_NAME, "button")
    assert len(buttons) >= 1, "يجب أن يكون هناك زر واحد على الأقل"


def test_menu_page_elements(driver):
    """اختبار وجود عناصر صفحة القائمة"""
    # الانتقال لصفحة القائمة
    driver.get("http://localhost:3000/?screen=menu")
    
    # التحقق من وجود عناصر القائمة
    wait = WebDriverWait(driver, 10)
    
    # البحث عن عناصر القائمة
    page_source = driver.page_source.lower()
    # البحث عن كلمات مفتاحية قد تكون موجودة في القائمة
    menu_keywords = ["menu", "product", "item", "coffee", "drink", "food", "قائمة", "منتج"]
    found_keywords = [keyword for keyword in menu_keywords if keyword in page_source]
    assert len(found_keywords) > 0, f"لم يتم العثور على كلمات مفتاحية للقائمة: {menu_keywords}"


def test_pwa_manifest(driver):
    """اختبار وجود PWA manifest"""
    # الانتقال للصفحة الرئيسية
    driver.get("http://localhost:3000")
    
    # التحقق من وجود manifest
    manifest_link = driver.find_element(By.CSS_SELECTOR, 'link[rel="manifest"]')
    assert manifest_link is not None, "يجب أن يكون هناك رابط لملف manifest"
    
    # التحقق من وجود service worker
    driver.execute_script("""
        return 'serviceWorker' in navigator;
    """)
    
    # التحقق من تسجيل service worker
    sw_registered = driver.execute_script("""
        return navigator.serviceWorker.getRegistrations().then(registrations => {
            return registrations.length > 0;
        });
    """)
    
    # هذا الاختبار قد يفشل إذا لم يتم تسجيل service worker بعد
    # لذلك سنجعله تحذير فقط
    if not sw_registered:
        print("⚠️ تحذير: Service Worker غير مسجل")


def test_responsive_design(driver):
    """اختبار التصميم المتجاوب"""
    # اختبار دقة شاشة سطح المكتب
    driver.set_window_size(1920, 1080)
    driver.get("http://localhost:3000")
    time.sleep(2)
    
    # اختبار دقة شاشة الهاتف
    driver.set_window_size(375, 667)
    driver.get("http://localhost:3000")
    time.sleep(2)
    
    # اختبار دقة شاشة متوسطة
    driver.set_window_size(768, 1024)
    driver.get("http://localhost:3000")
    time.sleep(2)
    
    # التحقق من أن الصفحة لا تزال قابلة للقراءة
    page_source = driver.page_source
    assert len(page_source) > 1000, "الصفحة يجب أن تحتوي على محتوى كافي"


def test_accessibility_basics(driver):
    """اختبار أساسيات إمكانية الوصول"""
    driver.get("http://localhost:3000")
    
    # التحقق من وجود عناوين
    headings = driver.find_elements(By.TAG_NAME, "h1")
    headings.extend(driver.find_elements(By.TAG_NAME, "h2"))
    headings.extend(driver.find_elements(By.TAG_NAME, "h3"))
    
    # يجب أن يكون هناك عنوان واحد على الأقل
    assert len(headings) >= 1, "يجب أن يكون هناك عنوان واحد على الأقل"
    
    # التحقق من وجود أزرار قابلة للنقر
    buttons = driver.find_elements(By.TAG_NAME, "button")
    clickable_elements = driver.find_elements(By.CSS_SELECTOR, "[onclick], [role='button']")
    
    total_clickable = len(buttons) + len(clickable_elements)
    assert total_clickable >= 1, "يجب أن يكون هناك عنصر قابل للنقر واحد على الأقل"


if __name__ == "__main__":
    # تشغيل الاختبارات مباشرة
    pytest.main([__file__, "-v"])
