# 🧠 MatriCareAI – Fetal Diagnostic System using FetalTileNet

---

## 📌 Project Overview
**MatriCareAI** is an advanced AI-powered healthcare platform designed for early detection of maternal–fetal risks. By integrating clinical health parameters, ultrasound (USG) imaging biometry, and Cardiotocography (CTG) signals, the system provides a holistic view of fetal health.

At its core, the system utilizes **FetalTileNet**, a specialized deep learning architecture that enables accurate classification of prenatal growth patterns and early risk prediction.

---

## 🚀 Key Features
- **🔍 Two-Tier Risk Assessment:**
    - **Tier 1:** Clinical risk scoring based on maternal health parameters.
    - **Tier 2:** Deep learning-based multimodal analysis.
- **🧠 Multimodal Learning:** Seamlessly combines clinical, imaging (USG), and signal (CTG) data.
- **🖼️ Ultrasound Image Analysis:** Powered by CNN with a ResNet backbone and a **Tiling Strategy** for fine-grained feature extraction.
- **📈 CTG Signal Processing:** Time-series analysis of fetal heart rate to detect distress patterns.
- **🎯 Attention Mechanism:** Focuses on clinically relevant regions in USG and CTG data.
- **⚠️ Precise Risk Prediction:** Classifies into Low, Moderate, and High Risk categories.
- **💡 Decision Support System:** Real-time monitoring, alerts, and clinical recommendations.

---

## 🏗️ System Architecture
The system follows a robust two-tier architecture:

### 🔹 Tier 1: Clinical Risk Scoring
Evaluates parameters including:
- Blood Pressure, Hemoglobin, BMI
- Medical history & obstetric data
- *Output:* Initial risk score on a 1–10 scale.

### 🔹 Tier 2: Deep Learning Model (FetalTileNet)
- **USG Processing:** CNN + Tiling strategy.
- **CTG Processing:** Signal feature extraction.
- **Fusion Layer:** Combines clinical + imaging + signal features.
- **Attention Refinement:** Focuses on dominant risk indicators.
- *Output:* Final risk classification.

---

## 🧪 Methodology
1. **Data Collection:** Gathered clinical data, Ultrasound images, and CTG signals.
2. **Preprocessing:** Image normalization/enhancement and signal cleaning.
3. **Feature Extraction:** CNN-based vision features and signal-processing based CTG features.
4. **Multimodal Fusion:** Integration of heterogeneous data into a unified representation.
5. **Classification:** Final prediction of the maternal-fetal risk level.

---

## 📊 Results & Performance
The **FetalTileNet** architecture significantly outperforms standard models:

- **✅ Accuracy:** 91%
- **✅ F1-score:** 90%
- **📈 Improvement:** Tiling strategy provides superior performance over:
    - ResNet-50
    - DenseNet-121
    - Vision Transformers (ViT)

---

## 🛠️ Tech Stack
- **Frontend:** HTML, CSS, JavaScript (React.js), TypeScript
- **Styling:** Tailwind CSS, Lucide Icons, Framer Motion
- **AI Core (Research):** Python, TensorFlow / Keras / PyTorch
- **Processing Libraries:** NumPy, Pandas, OpenCV, Matplotlib
- **Infrastructure:** Google AI Studio (Gemini-Flash API Integration)

---

## 📂 Datasets Used
- 📷 **Ultrasound Fetus Dataset**
- ❤️ **CTG (Fetal Health Classification Dataset)**
- 📋 **Maternal Clinical Dataset**

---

## 📋 Applications
- 🏥 **Hospitals & Clinics:** Real-time diagnostic assistance.
- 🌍 **Rural Healthcare Systems:** Bridging the gap in underserved areas.
- 👩‍⚕️ **Decision Support:** Empowering doctors with AI-driven insights.
- 🤰 **Pregnancy Monitoring:** Continuous health tracking for mothers.

---

## 👨‍💻 Authors & Academic Credits
**Project Developed by:**
- **Samiksha Umesh Jagne**
- **Chinmay Anant Patil**
- **Sanika Laxman Raul**

**Academic Mentors:**
- **Guide:** Dr. Yogesh Pingle
- **Co-Guide:** Dr. Vikas Gupta

**Institution:**
- **Vidyavardhini’s College of Engineering & Technology (VCET)**

---

## ⚠️ Limitations & Future Scope
- **Limitations:** Dependent on data quality; requires significant computational resources for Tier 2 analysis; intended as a support tool, not a replacement for professionals.
- **Future Scope:**
    - Integration with IoT wearable devices.
    - Transition to Transformer-based architectures.
    - **Explainable AI (XAI)** integration for clinical transparency.
    - Large-scale clinical validation & Mobile/Edge deployment.


---

## 📜 License
This project is for academic and research purposes.

## ⭐ Acknowledgment
Special thanks to **Vidyavardhini’s College of Engineering & Technology**, our mentors, and the healthcare professionals who provided domain expertise for this research.

<div align="center">
  <i>Developed for Academic Excellence under the guidance of VCET Faculty.</i>
</div>
