
# NUS Go‑Live — خطوة بخطوة (Production)

## 1) جهاز الاستضافة
- OS: Ubuntu 22.04+
- DNS: وجّه A/AAAA لـ `nus.example.com` → IP الخادم
- فتح المنافذ: 80, 443 (TCP) و 3478 (UDP لِـ TURN)

```bash
bash scripts/provision_host.sh
logout # ثم ادخل ثانية ليفعّل docker للمستخدم
```

## 2) الأسرار والبيئة
انسخ `.env.example` إلى `.env` ثم عدّل:
```
POSTGRES_PASSWORD=...
JWT_SECRET=...
TURN_SECRET=CHANGE_ME_TURN_STATIC_SECRET
USE_ONNX=true           # إذا أضفت models/ser.onnx
DOMAIN=nus.example.com
```

## 3) (اختياري) إحضار نموذج SER
```
MODEL_URL="https://<your-model>/ser.onnx" bash scripts/fetch_ser_model.sh
```

## 4) التشغيل
```bash
bash scripts/deploy.sh
```

## 5) فحص سريع
```bash
make ci-smoke
# افتح المتصفح: https://nus.example.com
# جرّب: /social  /vent  /coaching  /consulting  /assessments
# جرّب: /xr/beach  /xr/breathe  /video/test
```

## 6) ملاحظات TURN/WebRTC
- عدّل `turn/turnserver.conf` لتعيين `listening-ip` و `external-ip` في البيئة السحابية.
- تطبيقات الويب/الموبايل ستطلب `/api/consulting/turn/credentials` تلقائيًا للحصول على بيانات اعتماد الوقت.
- إن كان NAT صعب: استخدم عنوان IP عام لخادم TURN ووجّه DNS فرعي (turn.nus.example.com).

## 7) أمان وامتثال
- راقب سجلات السلامة عبر `/api/safety/*` وفعّل إجراءات الطوارئ عند `CRITICAL`.
- وثِّق تدفقات الموافقات (PDPL) في سياسة الخصوصية وApp Privacy / Privacy Manifest (iOS).
