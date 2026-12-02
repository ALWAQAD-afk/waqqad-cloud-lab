# سلسلة الأندلس والمغرب (`sandbox/andalus_pilot`)

مشروع موشن غرافيكس وثائقي عربي يغطّي منهج التاريخ الأندلسي والمغربي كاملاً عبر **4 حلقات** (`52 ثانية` لكل حلقة، `1920×1080` بمعدل `30fps`، إجمالي `1560` إطاراً) مبنية على قالب موحّد بتصميم المخطوطات الأندلسية (`AndalusEpisode`) وبيانات منفصلة داخل `src/data/`.

## الحلقات الأربع المسجّلة في `src/Root.tsx`
1. **`AndalusPilot`** ([`src/data/ep1.json`](./src/data/ep1.json)): الأندلس: من الفرار إلى الإمارة (عبد الرحمن الداخل).
2. **`AndalusEp2`** ([`src/data/ep2.json`](./src/data/ep2.json)): الأندلس: الثورات والنهضة الحضارية (الحكم الربضي ← عبد الرحمن الأوسط، المذهب المالكي وزرياب).
3. **`AndalusEp3`** ([`src/data/ep3.json`](./src/data/ep3.json)): عصر الخلافة والحجابة العامرية (الناصر، المستنصر، المنصور، المظفر وشنجول).
4. **`AndalusEp4`** ([`src/data/ep4.json`](./src/data/ep4.json)): المرابطون والموحدون: معارك المصير (الزلاقة، سقوط المرابطين، الأرك والعقاب وما بعدها).

## التشغيل عبر GitHub Actions (`render-remotion.yml`)
- عند الدفع التلقائي إلى `main` (أو اختيار `composition_id: ALL` يدوياً)، يقرأ سير العمل قائمة `compositions` من [`render.json`](./render.json) ويرندر جميع الحلقات الأربع ويسلّمها تلقائياً إلى Telegram و GitHub Releases (`latest-renders`) و Artifacts.
- يمكن أيضاً رندر حلقة واحدة بتحديد `project_dir: sandbox/andalus_pilot` و `composition_id` بأحد المعرّفات الأربع.
