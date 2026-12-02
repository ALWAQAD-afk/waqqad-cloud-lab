# مختبر وقّاد السحابي (`waqqad-cloud-lab`)

بيئة اختبار ورندر سحابية قابلة لإعادة الاستخدام لمشاريع الرسوم المتحركة والوسائط (**Manim CE** و **Remotion** و **FFmpeg**) تعمل بالكامل عبر **GitHub Actions** و **Google Colab**، دون الحاجة لتثبيت أي محركات ثقيلة على الهاتف (Android) أو الأجهزة محدودة الذاكرة.

---

## هيكل المستودع

```text
waqqad-cloud-lab/
├── .agents/skills/                   # مهارات Markdown خفيفة للمشروع (Remotion, Manim, FFmpeg)
├── .github/workflows/
│   ├── build-image.yml               # بناء الحاوية السحابية مرة واحدة ودفعها إلى GHCR
│   ├── render-manim.yml              # رندر مشاهد Manim ورفع ملف MP4 كـ Artifact
│   └── render-remotion.yml           # رندر مقاطع Remotion مع npm cache ورفع MP4 كـ Artifact
├── docker/
│   └── Dockerfile                    # Python 3.12 + Manim CE + Node 22 LTS + Chromium + FFmpeg + خطوط عربية
├── colab/
│   └── cloud_runner.ipynb            # دفتر Google Colab لتشغيل مهام T4 GPU والحفظ في Google Drive
└── sandbox/
    ├── andalus_pilot/                # مشروع موشن غرافيكس وثائقي عربي (52 ثانية) بتصميم المخطوطات الأندلسية
    ├── manim_hello/scene.py          # اختبار دخاني لمدة 3 ثوانٍ بعنوان عربي (خط Amiri)
    └── remotion_hello/               # مشروع Remotion مبدئي لمدة 3 ثوانٍ (بدون node_modules)
```

---

## (أ) بناء الحاوية السحابية مرة واحدة (`build-image.yml`)

تحتوي الحاوية المسبقة البناء على:
- **Python 3.12 + Manim Community Edition** (مع Cairo و Pango، وبدون حزمة `texlive-full` الضخمة للحفاظ على سرعة البناء والسحب).
- **Node.js 22 LTS + Chromium** جاهز لرندر Remotion.
- **FFmpeg** والخطوط العربية: `Amiri` و `Reem Kufi` و `IBM Plex Sans Arabic` و `Noto Arabic`.

### خطوات التشغيل (مرة واحدة فقط أو عند تعديل `Dockerfile`):
1. افتح المستودع على GitHub وانتقل إلى تبويب **Actions**.
2. اختر سير العمل **Build Cloud Render Image** (`build-image.yml`).
3. اضغط على **Run workflow** ثم اترك الوسم الافتراضي `latest` واضغط **Run workflow**.
4. بعد اكتمال البناء، ستُنشر الحاوية تلقائياً على:
   ```text
   ghcr.io/alwaqad-afk/waqqad-cloud-lab:latest
   ```

---

## (ب) تشغيل الرندر السحابي من الهاتف أو الحاسوب

بمجرد جاهزية الحاوية على GHCR، يمكنك إطلاق أي مهمة رندر من متصفح الهاتف أو تطبيق GitHub أو الحاسوب خلال ثوانٍ:

### 1. رندر مشهد Manim (`render-manim.yml`)
1. افتح تبويب **Actions** ← اختر **Render Manim Scene**.
2. اضغط **Run workflow** وحدّد المدخلات:
   - `scene_file`: مسار ملف المشهد (الافتراضي: `sandbox/manim_hello/scene.py`).
   - `scene_name`: اسم الصنف (الافتراضي: `ArabicHelloScene`).
   - `quality`: جودة الرندر (`l` = 480p، `m` = 720p، `h` = 1080p، `k` = 4K).
3. بعد انتهاء التشغيل، انزل إلى قسم **Artifacts** في صفحة التشغيل وحمّل ملف `.mp4`.

### 2. رندر مقطع Remotion (`render-remotion.yml`)
1. افتح تبويب **Actions** ← اختر **Render Remotion Composition**.
2. اضغط **Run workflow** وحدّد المدخلات:
   - `project_dir`: مجلد مشروع Remotion (الافتراضي: `sandbox/remotion_hello`).
   - `composition_id`: معرّف الـ Composition (الافتراضي: `ArabicHello`).
3. يستخدم سير العمل ذاكرة التخزين المؤقت لـ `npm` والحاوية الجاهزة لرندر الفيديو ورفعه تلقائياً في **Artifacts**.

---

## (ج) تشغيل مهام GPU عبر Google Colab + Google Drive

للمشاريع الثقيلة أو التجارب التي تستفيد من بطاقة الرسوميات المجانية **T4 GPU**:

1. افتح الدفتر مباشرة في Google Colab:
   - `https://colab.research.google.com/github/ALWAQAD-afk/waqqad-cloud-lab/blob/main/colab/cloud_runner.ipynb`
2. من القائمة العلوية اختر: **Runtime ← Change runtime type ← T4 GPU**.
3. شغّل الخلايا بالترتيب:
   - **الخلية 1:** ربط **Google Drive** وتجهيز مجلد المخرجات `/content/drive/MyDrive/waqqad-cloud-lab-outputs`.
   - **الخلية 2:** استنساخ المستودع أو تحديثه عبر `git pull`.
   - **الخلية 3:** تثبيت سريع للخطوط العربية و Manim CE باستخدام `uv pip install`.
   - **الخلية 4:** رندر المشهد المطلوب ونسخ ملف `.mp4` النهائي مباشرة إلى Google Drive.
   - **الخلية 5:** معاينة الفيديو داخل الدفتر مباشرة.

---

## المهارات المحلية للمشروع (`.agents/skills/`)

يضم المستودع مهارات Markdown خفيفة ومخصصة لوكلاء البرمجة بالذكاء الاصطناعي (Antigravity / OpenCode) داخل `.agents/skills/`:
- مهارات **Remotion** (`remotion-dev/skills`)
- مهارات **Manim** (`adithya-s-k/manim_skill`)
- مهارة **FFmpeg** (`n0an/ffmpeg-skill`)
