# نهال · Nehāl

کافه‌ای تعاملی، سه‌بعدی و فارسی (راست‌به‌چپ)، ساخته‌شده به‌عنوان هدیه. استاتیک کامل، بدون بک‌اند؛ قابل انتشار روی GitHub Pages.

## اجرا
```bash
npm install
npm run dev        # توسعه
npm test           # تست‌های محتوا و منطق سفارش
npm run build      # خروجی در dist/ (مسیرهای نسبی: base './')
npm run preview
```

## انتشار روی GitHub Pages
۱) مخزن را بسازید و پوشهٔ پروژه را در شاخهٔ `main` بگذارید. ۲) Settings → Pages → Source: **GitHub Actions**. ۳) workflow آماده در `.github/workflows/deploy.yml` تست و بیلد را اجرا و منتشر می‌کند. چون `base: './'` است، روی زیرمسیر مخزن هم کار می‌کند.

## پارامترهای دیباگ
`?debug` (نمایش FPS و `window.__nehal`)، `?wp=<hall|counter|shop|reading|garden|art|photo|personal|hidden>`، `?open` (باز کردن باغ پنهان)، `?q=0|1|2` (کیفیت اجباری).

## ساختار
`src/config` (محتوا، رنگ، نقاط حرکت، فهرست صدا) · `src/world` (معماری و مناطق، رویه‌ای) · `src/characters/fifi.js` · `src/state` (منطق سفارش ۶۰ ثانیه‌ای بر پایهٔ زمان مطلق) · `src/audio` · `src/ui`.

## جایگزینی دارایی‌ها
صداها: `src/config/audio-manifest.js` · عکس‌ها: `public/assets/images/photo-N.jpg` · لوگو: `public/assets/brand/nehal-logo.png` · فیفی: ماژول `createFifi()` قابل جایگزینی با مدل واقعی.

مستندات: TECHNICAL_DECISION · PROJECT_INVENTORY · PROJECT_STATUS · ASSET_MANIFEST · QUALITY_ASSURANCE_REPORT · CREDITS.
