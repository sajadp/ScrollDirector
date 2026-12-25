<div dir="rtl">

# راهنمای فارسی ScrollDirector

[![بازی نور، نمونهٔ فارسی با فونت وزیرمتن](docs/persian.jpg)](https://sajadp.github.io/ScrollDirector/fa/)

این اسکیل ویدیو را با اسکرول صفحه جلو و عقب می‌برد. [دموی فارسی](https://sajadp.github.io/ScrollDirector/fa/) را باز کنید و زمان شروع فصل‌ها را در ویرایشگر تغییر دهید. برای ذخیرهٔ تغییرات خروجی JSON بگیرید.

در [دموی خودرو](https://sajadp.github.io/ScrollDirector/vanta/) از کنار چرخ جلو به کابین نزدیک شوید. در [دموی هدفون](https://sajadp.github.io/ScrollDirector/sonora/) با اسکرول معکوس قطعه‌ها را سر جای خود برگردانید. در [دموی پرواز](https://sajadp.github.io/ScrollDirector/talus/) از ابرها به میان برج‌ها بروید. دکمهٔ Play film پخش را شروع می‌کند و با اسکرول، کنترل دوباره دست شماست.

فیلم‌ها را با یک رندرکنندهٔ سه‌بعدی جداگانه ساختیم. خود اسکیل از روی فیلم‌ها و متن فصل‌ها، صفحه‌های تعاملی را تولید کرد.

برای نصب سریع، [بستهٔ اسکیل](https://github.com/sajadp/ScrollDirector/releases/download/v0.2.1/scrolldirector-skill-0.2.1.zip) را بگیرید. پوشهٔ `scrolldirector` را از حالت فشرده خارج کنید و در مسیر `.agents/skills/` پروژه قرار دهید. برای ساخت صفحه از روی ویدیو به Node.js نسخهٔ ۲۰ یا بالاتر، FFmpeg و ffprobe نیاز دارید.

اگر کل مخزن را دانلود کرده‌اید و می‌خواهید اسکیل در همهٔ پروژه‌ها در دسترس باشد، دستور زیر را در پوشهٔ اصلی مخزن اجرا کنید.

</div>

```sh
node tools/install.mjs
```

<div dir="rtl">

برای شروع، یک گفت‌وگوی تازه در Codex باز کنید و این درخواست را بنویسید.

> با `$scrolldirector` از ویدیوی من یک صفحهٔ فارسی سه‌فصلی بساز و پخش آن را روی موبایل و دسکتاپ بررسی کن.

[پیش‌نیازها و راهنمای کامل انگلیسی](README.md)

</div>
