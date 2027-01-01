# UJ Faculty CV Builder

**Version 1.0. Designed and developed by [Husam Saad Al-Dosari](https://www.linkedin.com/in/husam-al-dosari-950721383/).**

An app that builds a complete academic CV for University of Jeddah faculty, in the university's visual identity. It runs on the web, phones and tablets, Windows, macOS and Linux from one codebase.

> [!IMPORTANT]
> **The code is here to be viewed, not used.** It is published as a portfolio piece. Running, copying, modifying, hosting or redistributing it needs written permission. See [LICENSE](LICENSE).

[اقرأ بالعربية](#بالعربية)

![The editor with a live CV preview](docs/editor-arabic.png)

| The same editor in English, dark theme | Ten colours from the university's identity |
|---|---|
| ![English interface in dark theme](docs/editor-english-dark.png) | ![Template gallery](docs/colours.png) |

| On a phone | The exported CV |
|---|---|
| <img src="docs/phone.png" width="300" alt="The app on a phone"> | <img src="docs/cv.png" width="440" alt="First page of an exported CV"> |

The person shown in the pictures is fictional.

## What it does

- **Live preview.** The CV is laid out as real A4 pages while you type, and sections move to the next page without being cut.
- **16 content sections**, from qualifications and career progression to thesis supervision, community service, publications and books. You can also add sections of your own. Empty optional sections stay out of the CV.
- **Arabic and English interface**, right-to-left and left-to-right. The CV itself is always in English.
- **Paste from Word.** A pasted list is split into separate bullet points.
- **Academic profiles.** ORCID, Google Scholar, Scopus and LinkedIn appear as clickable links in the PDF, and publications can be imported from ORCID.
- **PDF and PNG export.** The CV's data is stored inside the exported file, so uploading it later brings everything back for editing.
- **Works offline** once installed. What you type is saved on your own device, and there is no account to create.
- **Light and dark themes**, undo and redo, photo cropping, and an illustrated help centre.

## How it is built

| Part | Approach |
|---|---|
| Interface | Plain HTML, CSS and JavaScript, with no framework |
| Web and mobile | Installable progressive web app with an offline cache |
| Windows, macOS, Linux | Electron |
| Export | jsPDF and html2canvas in the browser, selectable-text PDF on desktop |
| Testing | About 200 automated checks, run in six desktop, tablet and phone configurations |

```
web/js/app.js         interface, saving, undo, gallery, export
web/js/cv.js          CV sections and A4 page layout
web/js/templates.js   the template and its ten colours
web/js/carry.js       stores CV data inside PDF and PNG files, and reads it back
web/js/i18n.js        Arabic and English text
web/css/              app, phone and CV styles
electron/             desktop shell
scripts/              tests and packaging
```

The hosted address in the source has been replaced with a placeholder, so the download links and QR code in this copy lead nowhere.

## Rights

© 2026 Husam Saad Al-Dosari. All rights reserved. For permission to use any part of this work, get in touch on [LinkedIn](https://www.linkedin.com/in/husam-al-dosari-950721383/).

The University of Jeddah's name and logo belong to the university. jsPDF, html2canvas and the Cairo typeface belong to their authors and keep [their own licences](web/vendor/licenses).

---

<div dir="rtl">

## بالعربية

### منشئ السيرة الذاتية لأعضاء هيئة التدريس بجامعة جدة

**الإصدار الأول 1.0، من تطوير وتأسيس [حسام سعد الدوسري](https://www.linkedin.com/in/husam-al-dosari-950721383/)**

برنامج يُنشئ سيرة ذاتية أكاديمية كاملة بهوية جامعة جدة، ويعمل على الويب والجوال والآيباد وويندوز وماك ولينكس.

**الكود معروض للاطلاع فقط.** لا يُسمح بتشغيله أو نسخه أو تعديله أو استضافته أو إعادة نشره إلا بإذن كتابي. التفاصيل في [الترخيص](LICENSE).

- **معاينة مباشرة** على صفحات A4 أثناء الكتابة.
- **16 قسمًا للمحتوى**، مع إمكانية إضافة أقسام خاصة. الأقسام الاختيارية الفارغة لا تظهر في السيرة.
- **واجهة بالعربية والإنجليزية**، والسيرة نفسها بالإنجليزية.
- **اللصق من الوورد**: كل سطر يصير نقطة مستقلة.
- **حسابات أكاديمية**: ORCID وGoogle Scholar وScopus وLinkedIn بروابط تعمل داخل ملف PDF.
- **تنزيل PDF وPNG**، ويمكن رفع الملف لاحقًا لإكمال التعديل عليه.
- **يعمل بدون إنترنت** بعد تثبيته، والبيانات محفوظة على جهاز المستخدم.
- **عشرة ألوان** من هوية الجامعة، ومظهر فاتح وداكن.

© 2026 حسام سعد الدوسري. جميع الحقوق محفوظة. اسم جامعة جدة وشعارها ملك للجامعة.

</div>
