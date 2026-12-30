
  import { createRoot } from "react-dom/client";
  import App from "./App.tsx";
  import "./index.css";
  import "./styles/cafe-refresh.css";

  createRoot(document.getElementById("root")!).render(<App />);

  // تسجيل Service Worker بشكل آمن
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js')
        .then((registration) => {
          console.log('✅ Smart Café: Service Worker registered successfully:', registration.scope);
          
          // التحقق من وجود تحديثات
          registration.addEventListener('updatefound', () => {
            const newWorker = registration.installing;
            if (newWorker) {
              newWorker.addEventListener('statechange', () => {
                if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                  // إشعار المستخدم بوجود تحديث
                  if (confirm('تحديث جديد متاح! هل تريد إعادة تحميل الصفحة؟')) {
                    window.location.reload();
                  }
                }
              });
            }
          });
        })
        .catch((error) => {
          console.error('❌ Smart Café: Service Worker registration failed:', error);
        });
    });
  }
  