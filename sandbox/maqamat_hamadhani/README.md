# مقامات بديع الزمان الهمذاني — قالب Remotion دائم (`sandbox/maqamat_hamadhani`)

قالب طباعي هادئ ونظيف لتصيير مقامات بديع الزمان الهمذاني بدقة `1920x1080` ومعدل `24fps`، مبني على `sandbox/remotion_hello` ليعمل مباشرة عبر سير العمل `.github/workflows/render-remotion.yml`.

## المبادئ التصميمية
- خلفية ورقية سادة منسجمة مع ألوان اللوحة (`#EFECE0` للمقامة القريضية).
- عرض اللوحة داخل إطار ثابت ونظيف (`objectFit: "contain"`) دون تمديدها لملء الشاشة.
- مساحة نصية واسعة صافية بتباين عالٍ (`#141D26`) وخط `Amiri` كلاسيكي بالتشكيل الكامل (`RTL`).
- سطران إلى ثلاثة أسطر كحد أقصى في الشاشة، بانتقال تلاشي هادئ `150ms` فقط (دون أي تلوين كلمة بكلمة أو حركات قافزة أو توهج).

## بنية المجلد
```text
sandbox/maqamat_hamadhani/
├── package.json              # يتضمن postinstall لتحويل أي .opus إلى audio.mp3 تلقائياً
├── remotion.config.ts        # يربط staticFile مباشرة بمجلد episodes/
├── render.json               # يحدد التركيب الافتراضي عند الدفع إلى main
├── scripts/
│   └── prepare_episode.py    # يحوّل تلقائياً أي *.opus عبر FFmpeg إلى audio.mp3 عند الحاجة
├── src/
│   ├── index.ts
│   ├── types.ts
│   ├── episodes.ts           # سجل المقامات (إضافة مقامة جديدة = إدخال واحد هنا)
│   ├── MaqamaVideo.tsx       # القالب البصري الموحّد
│   └── Root.tsx              # يسجّل لكل مقامة: Preview15s + النسخة الكاملة
└── episodes/
    └── qaridiyyah/
        ├── Audio.opus
        ├── audio.mp3         # يُولَّد تلقائياً عبر scripts/prepare_episode.py
        ├── bg.jpeg
        ├── text_source.txt   # النص المرجعي المشكول من ويكي مصدر
        ├── text.txt          # النص النهائي المطابق للتلاوة
        ├── diff_notes.md     # توثيق الفروق المعتمدة (>=75%)
        └── phrases.json      # توقيت الجمل والأبيات
```

## إضافة مقامة جديدة
1. أنشئ مجلداً تحت `episodes/<slug>/` وضع فيه `Audio.opus` و`bg.jpeg` و`text_source.txt` و`text.txt` و`diff_notes.md` و`phrases.json`.
2. شغّل `python3 scripts/prepare_episode.py <slug>` (أو `--all`) لتحويل `.opus` إلى `audio.mp3` تلقائياً عبر FFmpeg.
3. أضف المقامة في `src/episodes.ts` (وسيتولّى `src/Root.tsx` تسجيل نسختَي `<Id>Preview15s` و`<Id>` تلقائياً).
4. لاختبار أول 15 ثانية عبر GitHub Actions: اضبط `render.json` على `<Id>Preview15s` أو شغّل `render-remotion.yml` عبر `workflow_dispatch`.
