---
sidebar_position: 53
title: ہارڈ ویئر
description: Hardware requirements and recommendations for the course
---

# ہارڈ ویئر

## 🖥️ کمپیوٹر کی ضروریات

### کم از کم تقاضے

| جزو | کم از کم | تجویز کردہ |
|----|--------|--------|
| CPU | 4-core @ 2.5GHz | 8-core @ 3.0GHz |
| RAM | 16GB | 32GB |
| GPU | Integrated | RTX 3060 (12GB) |
| اسٹوریج | 500GB SSD | 1TB SSD |
| OS | Ubuntu 20.04/22.04 | Ubuntu 22.04 |

### GPU کی تفصیلات

**RTX 3060 (12GB) یا اس سے بہتر:**
- مODULE 3: Isaac Sim کے لیے ضروری
- مODULE 4: VLA ماڈلز کی تربیت کے لیے ضروری
- CUDA 11.8+ کی حمایت

**GPU کی تجویز:**
- RTX 3060: مینیمل VLA تربیت
- RTX 3080: اوسط VLA تربیت
- RTX 4090: اعلیٰ VLA تربیت

## 🤖 روبوٹس

### TurtleBot3 (مODULE 1 & 2 کے لیے تجویز کردہ)

**اشیاء:**
- TurtleBot3 Burger یا Waffle
- Raspberry Pi 4 (4GB یا 8GB)
- LDS-02 لیزر ڈیسٹنس سینسر
- Intel RealSense D435 (اختیاری)

**قیمت:** $800-1200

### Jetson Nano (مODULE 3 & 4 کے لیے تجویز کردہ)

**اشیاء:**
- Jetson Nano Developer Kit
- 5V/4A پاور اڈاپٹر
- 32GB microSD کارڈ
- کیس اور ہیٹ سکنکس

**قیمت:** $150-200

### JetBot (مODULE 4 کے لیے اختیاری)

**اشیاء:**
- JetBot AI Kit
- Jetson Nano Developer Kit
- چیسیس اور کمپوننٹس

**قیمت:** $300-400

## 📷 سینسرس

### کیمرے

**Intel RealSense D435:**
- ڈیپتھ + RGB
- ROS 2 انٹیگریشن
- 3D میپنگ کے لیے بہترین

**Logitech C920:**
- HD ویڈیو
- کم قیمت
- 2D وژن کے لیے

### لیڈار

**Hokuyo URG-04LX-UG01:**
- 2D لیڈار
- 4m رینج
- ROS 2 کے ساتھ مطابقت

**RPLIDAR A1M8:**
- 360° سکیننگ
- کم قیمت
- 12m رینج

## 🛠️ ٹولز

### اوزار

- ملٹی میٹر
- سولڈرینگ آئرن
- جمپر وائرس
- برد کٹر
- ڈیسکولن سکریو ڈرائیور سیٹ

### کمپوننٹس

- ریزسٹرز (مختلف ویلیوز)
- کیپس (مختلف ویلیوز)
- LED (مختلف رنگ)
- بٹنز
- پوٹینشیومیٹر

## 📦 خریداری کی تجاویز

### مODULE 1 & 2 کے لیے

**TurtleBot3 + اضافی سینسرس**
- TurtleBot3 Burger: $700
- RealSense D435: $150
- **کل:** $850

### مODULE 3 & 4 کے لیے

**Jetson Nano + کمپوننٹس**
- Jetson Nano: $100
- اسٹوریج + کیس: $50
- **کل:** $150

### بجٹ اختیارات

**کم قیمت کمپیوٹر:**
- AMD Ryzen 5 5600X
- 32GB RAM
- RTX 3060 12GB
- 1TB NVMe SSD
- **کل:** $1000

## 📅 خریداری ٹائم لائن

```mermaid
gantt
    title ہارڈ ویئر خریداری ٹائم لائن
    dateFormat  YYYY-MM-DD
    section خریداری
    آرڈر کرنا         :2025-01-01, 2d
    TurtleBot3         :active, 2025-01-03, 14d
    Jetson Nano        :2025-01-03, 10d
    سینسرس            :2025-01-10, 7d
    ٹولز              :2025-01-15, 5d
    section تیاری
    اسیمبلی           :2025-01-20, 5d
    ٹیسٹنگ            :2025-01-25, 5d
```

## 💡 نکات

### بجٹ کے نکات

- **Used ہارڈ ویئر:** کم قیمت کے لیے eBay/Amazon
- **گروپ خریداری:** کلاس میٹس کے ساتھ ڈیلز
- **edu رعایت:** NVIDIA Jetson کے لیے

### استحکام کے نکات

- **بیک اپ کمپوننٹس:** اضافی چیزیں رکھیں
- **کیبل مینجمنٹ:** اچھی کیبلس اور ٹائیز
- **کیس:** روبوٹ کے لیے حفاظتی کیس

## 🔧 سیٹ اپ گائیڈ

### Ubuntu 22.04 انسٹالیشن

1. USB ڈرائیو تیار کریں
2. BIOS میں بوٹ آرڈر تبدیل کریں
3. ROS 2 Humble انسٹال کریں

### ROS 2 کنفیگریشن

```bash
# ROS 2 انسٹال کریں
sudo apt update
sudo apt install ros-humble-desktop
source /opt/ros/humble/setup.bash
```

## 📞 تکنیکی مدد

- **ROS ڈیبگنگ:** [link]
- **Hardware فورم:** [link]
- **کلاس ڈسکشن:** [link]

## 📋 چیک لسٹ

### مODULE 1 کے لیے

- [ ] کمپیوٹر کے تقاضے
- [ ] TurtleBot3
- [ ] کیمرا
- [ ] ROS 2 سیٹ اپ

### مODULE 2 کے لیے

- [ ] Gazebo سیٹ اپ
- [ ] Nav2 سیٹ اپ
- [ ] SLAM ٹولز

### مODULE 3 کے لیے

- [ ] RTX GPU
- [ ] Isaac Sim
- [ ] Jetson Nano

### مODULE 4 کے لیے

- [ ] VLA ماڈلز
- [ ] گہرائی کیمرے
- [ ] GPU تربیت

## 📈 ترقی کا جائزہ

ہارڈ ویئر کی ضروریات وقت کے ساتھ اپ ڈیٹ کی جائیں گی۔