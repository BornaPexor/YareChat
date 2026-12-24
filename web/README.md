<div dir="rtl">

# یارِ چت در مرورگر

[استفاده از نسخهٔ آنلاین](https://yarechat.borna-rahmani.workers.dev/)

پوشهٔ <bdi>public</bdi> شامل فایل‌های PWA و پوشهٔ <bdi>api</bdi> شامل Worker ثبت ورود است. تبدیل حروف در مرورگر انجام می‌شود. سرویس ورود متن چت را دریافت نمی‌کند.

### راه‌اندازی یک نسخهٔ جداگانه

1. پوشهٔ <bdi>public</bdi> را در ریشهٔ یک سایت HTTPS میزبانی کنید.
2. یک پایگاه دادهٔ D1 خالی بسازید و آن را با نام <bdi>DB</bdi> به Worker فایل <bdi>api/worker.mjs</bdi> متصل کنید. جدول ورود در نخستین درخواست معتبر ساخته می‌شود.
3. فهرست <bdi>sites</bdi> را به مبدأ سایت خودتان محدود کنید. نشانی Worker را در <bdi>public/login.js</bdi> و سیاست <bdi>connect-src</bdi> در <bdi>public/index.html</bdi> تغییر دهید.
4. پیش از هر انتشار، نام کش را در <bdi>public/sw.js</bdi> تغییر دهید. داده‌های D1 را داخل مخزن قرار ندهید.

### آزمون محلی

آزمون با Node.js 24، Playwright و Chrome انجام می‌شود. در این پوشه <bdi>node test.cjs</bdi> را اجرا کنید. آزمون از SQLite در حافظه و دادهٔ ساختگی استفاده می‌کند.

</div>
