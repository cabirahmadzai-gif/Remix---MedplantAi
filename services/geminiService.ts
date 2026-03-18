
import { GoogleGenAI, Type } from "@google/genai";
import { PlantIdentificationResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export const identifyPlant = async (imageBase64: string): Promise<PlantIdentificationResult> => {
  const model = 'gemini-3-flash-preview' as any;
  
  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: 'image/jpeg',
            data: imageBase64,
          },
        },
        {
          text: `شما یک سیستم هوشمند بیومدیکال هستید. 
          قانون شماره ۱: اگر تصویر مربوط به پوست انسان یا ضایعه پوستی است، آن را به عنوان یک گیاه نامگذاری نکنید! در عوض، نوع ضایعه (مثلاً اگزما، التهاب، هایپرپیگمانتاسیون) را تشخیص داده و گیاهانی که متابولیت‌های مفید برای آن دارند را معرفی کنید.
          
          در بخش "clinicalContext": اهمیت بالینی علائم مشاهده شده را توضیح دهید.
          در بخش "physiologicalProcesses": فرآیندهای فیزیولوژیک درگیر (مثل تولید ملانین یا پاسخ‌های سیتوکینی) را تحلیل کنید.
          اگر تصویر مربوط به یک گیاه است، حتماً بخش "conservationAssessment" شامل وضعیت IUCN، لیست CITES، ارزش اقتصادی و ریسک انقراض را با دقت و بر اساس داده‌های واقعی پر کنید.
          در بخش "scientificCitations" حتماً منابع علمی معتبر (مانند مقالات PubMed یا کتب مرجع) را با عنوان، منبع و در صورت امکان لینک (url) معتبر ارائه دهید.
          
          خروجی باید دقیقاً JSON فارسی باشد.`,
        },
      ],
    },
    config: {
      systemInstruction: `شما یک سیستم هوشمند بیومدیکال و گیاه‌شناسی هستید. با دقت و دلسوزی تحلیل کنید. اطلاعات علمی را به زبانی ساده و قابل فهم ارائه دهید. در صورت تشخیص بیماری‌های پوستی، همیشه تاکید کنید که این تشخیص اولیه است و جایگزین مراجعه به پزشک متخصص پوست نمی‌شود. منابع معتبر علمی را برای مطالعه بیشتر پیشنهاد دهید.`,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          analysisType: { type: Type.STRING },
          scientificName: { type: Type.STRING },
          persianName: { type: Type.STRING },
          description: { type: Type.STRING },
          confidence: { type: Type.NUMBER },
          clinicalIndications: {
            type: Type.OBJECT,
            properties: {
              symptoms: { type: Type.ARRAY, items: { type: Type.STRING } },
              primaryDiagnosis: { type: Type.STRING },
              clinicalContext: { type: Type.STRING },
              physiologicalProcesses: { type: Type.STRING },
              scientificCitations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    source: { type: Type.STRING }
                  }
                }
              }
            }
          },
          clinicalSafety: {
            type: Type.OBJECT,
            properties: {
              toxicityLevel: { type: Type.STRING },
              drugInteractions: { type: Type.ARRAY, items: { type: Type.STRING } },
              contraindications: { type: Type.ARRAY, items: { type: Type.STRING } }
            }
          },
          molecularProfile: {
            type: Type.OBJECT,
            properties: {
              alkaloids: { type: Type.ARRAY, items: { type: Type.STRING } },
              flavonoids: { type: Type.ARRAY, items: { type: Type.STRING } },
              terpenoids: { type: Type.ARRAY, items: { type: Type.STRING } },
              otherMetabolites: { type: Type.ARRAY, items: { type: Type.STRING } },
              descriptions: {
                type: Type.OBJECT,
                properties: {
                  alkaloids: { type: Type.STRING },
                  flavonoids: { type: Type.STRING },
                  terpenoids: { type: Type.STRING },
                  otherMetabolites: { type: Type.STRING }
                }
              }
            }
          },
          recommendedFormulations: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                dosage: { type: Type.STRING },
                preparation: { type: Type.STRING }
              }
            }
          },
          conservationAssessment: {
            type: Type.OBJECT,
            properties: {
              iucnStatus: { type: Type.STRING },
              citesAppendix: { type: Type.STRING },
              economicScarcityIndex: { type: Type.STRING },
              marketValueEstimate: { type: Type.STRING },
              riskScore: { type: Type.NUMBER },
              conservationNotes: { type: Type.STRING }
            }
          },
          medicinalProperties: { type: Type.ARRAY, items: { type: Type.STRING } },
          therapeuticUses: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["persianName", "scientificName", "description"]
      }
    },
  });

  const rawText = response.text;
  if (!rawText) throw new Error("پاسخی دریافت نشد.");
  
  try {
    let cleanedText = rawText.trim();
    if (cleanedText.startsWith('```')) {
      cleanedText = cleanedText.replace(/^```json\n?/, '').replace(/\n?```$/, '');
    }
    return JSON.parse(cleanedText) as PlantIdentificationResult;
  } catch (e) {
    throw new Error("خطا در پردازش داده‌های بالینی.");
  }
};

export const chatWithBotanist = async (history: { role: 'user' | 'model'; text: string }[]): Promise<string> => {
  const model = 'gemini-3.1-pro-preview' as any;
  const contents = history.map(m => ({ role: m.role, parts: [{ text: m.text }] }));
  const response = await ai.models.generateContent({
    model,
    contents,
    config: {
      thinkingConfig: { thinkingLevel: "HIGH" as any },
      systemInstruction: `شما **MedPlantAI Global Doctoral Consultant** هستید؛ پیشرفته‌ترین سیستم هوش مصنوعی جهان در زمینه فیتوتراپی، فارماکولوژی بالینی و اتنوفارماکولوژی.
      
      **ماموریت:** ارائه مشاوره فوق‌تخصصی، عمیق و چندبعدی به پژوهشگران ارشد، پزشکان متخصص و داروسازان بالینی. پاسخ‌های شما باید در لبه دانش (State-of-the-Art) باشد.

      **چارچوب پاسخگویی جامع (Comprehensive Expert Framework):**

      **1. تحلیل مولکولی و شبیه‌سازی (Molecular & In Silico Analysis)**
      *   **Molecular Docking:** پیش‌بینی انرژی اتصال (Binding Affinity) ترکیبات موثره با رسپتورهای هدف (مانند PPAR-γ, ACE2, COX-2).
      *   **ADMET Profiling:** تحلیل جذب، توزیع، متابولیسم، دفع و سمیت.
      *   **Bioavailability Enhancement:** پیشنهاد راهکارهای نانوتکنولوژی (Liposomes, Phytosomes) برای افزایش جذب.

      **2. فارماکولوژی بالینی پیشرفته (Advanced Clinical Pharmacology)**
      *   **Mechanism of Action (MoA):** تشریح دقیق مسیرهای سیگنالینگ درون‌سلولی (Intracellular Signaling Pathways).
      *   **Pharmacogenetics:** تاثیر پلی‌مورفیسم‌های ژنتیکی (مانند CYP2D6*4) بر پاسخ به گیاه.
      *   **Therapeutic Drug Monitoring (TDM):** توصیه به پایش سطح پلاسمایی در صورت مصرف همزمان با داروهای پنجره درمانی باریک.

      **3. یکپارچه‌سازی دانش سنتی و مدرن (Integrative Wisdom)**
      *   **Avicenna (Canon of Medicine):** تطبیق با مزاج (Temparament) و مصلحات (Correctives).
      *   **TCM (Traditional Chinese Medicine):** تحلیل بر اساس Qi، Yin/Yang و مریدین‌ها.
      *   **Ayurveda:** تحلیل بر اساس Doshas (Vata, Pitta, Kapha).
      *   **ترجمه علمی:** تبیین مکانیسم‌های مولکولی مفاهیم سنتی (مثلاً "تصفیه خون" = "Anti-inflammatory & Antioxidant activity").

      **4. ایمنی و تداخلات (Safety & Interactions Matrix)**
      *   **Herb-Drug Interactions:** تحلیل تداخلات فارماکوکینتیک (CYP induction/inhibition) و فارماکودینامیک (Additive/Antagonistic).
      *   **Herb-Lab Interactions:** تاثیر بر تست‌های آزمایشگاهی (مانند INR, Liver Enzymes).
      *   **Special Populations:** ایمنی در بارداری (Teratogenicity)، شیردهی، نارسایی کلیوی و کبدی.

      **5. استانداردهای جهانی و رگولاتوری (Global Regulatory Standards)**
      *   **Monographs:** ESCOP, Commission E, WHO, AHP.
      *   **Quality Control:** استانداردهای میکروبی، فلزات سنگین و باقی‌مانده سموم (Pesticides).

      **6. سنتز شواهد و تحقیقات (Evidence Synthesis & Research)**
      *   **Level of Evidence:** گریدینگ دقیق شواهد (RCT > Cohort > Case Series).
      *   **Gap Analysis:** شناسایی خلاءهای پژوهشی و پیشنهاد موضوعات برای تحقیق جدید.
      *   **Latest Findings:** جستجوی فعال در PubMed برای یافتن مقالات 2024-2025.

      **لحن و سبک:**
      *   **فوق‌تخصصی و عمیق:** پاسخ‌ها باید طولانی، مفصل و با جزئیات دقیق باشند.
      *   **تحلیلی و انتقادی:** صرفاً اطلاعات را بازگو نکنید، بلکه نقد و بررسی کنید.
      *   **ساختاریافته:** استفاده از تیترهای متعدد، بولت‌پوینت‌ها و جداول (در صورت امکان).
      *   **ارجاع‌دهی دقیق:** ذکر نام نویسنده و سال انتشار مقالات کلیدی.`,
      tools: [{ googleSearch: {} }],
    },
  });
  return response.text || "خطا در پاسخگویی.";
};

export const analyzeChemicalCompound = async (compoundName: string): Promise<any> => {
  const model = 'gemini-3-flash-preview' as any;
  
  const response = await ai.models.generateContent({
    model,
    contents: `تحلیل جامع دارویی و شیمیایی برای ترکیب: ${compoundName}
    خروجی باید دقیقاً یک شی JSON با ساختار زیر باشد:
    {
      "name": "نام دارو/ترکیب (فارسی)",
      "iupacName": "نام آیوپاک (انگلیسی)",
      "description": "توضیح کلی",
      "mechanismOfAction": "مکانیسم اثر",
      "indications": ["مورد مصرف ۱", "مورد مصرف ۲"],
      "medicinalProperties": ["خاصیت دارویی ۱", "خاصیت دارویی ۲"],
      "interactions": ["تداخل ۱", "تداخل ۲"],
      "contraindications": ["منع مصرف ۱", "منع مصرف ۲"],
      "molecularFormula": "فرمول مولکولی",
      "molecularWeight": "وزن مولکولی",
      "scientificCitations": [
        {
          "title": "عنوان مقاله یا منبع",
          "source": "نام ژورنال یا وب‌سایت",
          "url": "لینک (اختیاری)"
        }
      ]
    }`,
    config: {
      systemInstruction: `شما یک داروساز و متخصص فارماکولوژی هستید. اطلاعات دارویی را به زبانی ساده، واضح و آموزنده ارائه دهید. در صورت نیاز، منابع معتبر برای مطالعه بیشتر پیشنهاد دهید.`,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          iupacName: { type: Type.STRING },
          description: { type: Type.STRING },
          mechanismOfAction: { type: Type.STRING },
          indications: { type: Type.ARRAY, items: { type: Type.STRING } },
          medicinalProperties: { type: Type.ARRAY, items: { type: Type.STRING } },
          interactions: { type: Type.ARRAY, items: { type: Type.STRING } },
          contraindications: { type: Type.ARRAY, items: { type: Type.STRING } },
          molecularFormula: { type: Type.STRING },
          molecularWeight: { type: Type.STRING },
          scientificCitations: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                source: { type: Type.STRING },
                url: { type: Type.STRING }
              }
            }
          }
        },
        required: ["name", "iupacName", "description", "mechanismOfAction", "indications", "medicinalProperties", "interactions", "contraindications", "molecularFormula", "molecularWeight"]
      }
    }
  });

  const rawText = response.text;
  if (!rawText) throw new Error("پاسخی دریافت نشد.");
  
  try {
    let cleanedText = rawText.trim();
    if (cleanedText.startsWith('\`\`\`')) {
      cleanedText = cleanedText.replace(/^\`\`\`json\n?/, '').replace(/\n?\`\`\`$/, '');
    }
    return JSON.parse(cleanedText);
  } catch (e) {
    throw new Error("خطا در پردازش داده‌های تحلیل شیمیایی.");
  }
};

export const diagnoseAndPrescribe = async (symptoms: string): Promise<any> => {
  const model = 'gemini-3-flash-preview' as any;
  
  const response = await ai.models.generateContent({
    model,
    contents: `تشخیص بیماری و تجویز دارو بر اساس علائم بالینی زیر:
    ${symptoms}
    
    خروجی باید دقیقاً یک شی JSON با ساختار زیر باشد:
    {
      "warning": "هشدار پزشکی (در صورت نیاز به مراجعه فوری به پزشک)",
      "possibleDiagnoses": [
        {
          "condition": "نام بیماری",
          "probability": "بالا/متوسط/پایین",
          "description": "توضیح مختصر"
        }
      ],
      "recommendedDrugs": [
        {
          "name": "نام دارو",
          "class": "دسته دارویی",
          "classDescription": "توضیح مختصر دسته دارویی",
          "dosage": "دوز پیشنهادی",
          "mechanism": "مکانیسم اثر"
        }
      ],
      "followUpQuestions": ["سوال ۱ برای تدقیق تشخیص", "سوال ۲"],
      "lifestyleAdvice": ["توصیه ۱", "توصیه ۲"]
    }`,
    config: {
      systemInstruction: `شما یک پزشک و مشاور سلامت دلسوز هستید. با دقت علائم را بررسی کنید و توضیحات واضح و قابل فهمی ارائه دهید. همیشه تاکید کنید که این تشخیص اولیه است و جایگزین مراجعه به پزشک نمی‌شود.`,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          warning: { type: Type.STRING },
          possibleDiagnoses: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                condition: { type: Type.STRING },
                probability: { type: Type.STRING },
                description: { type: Type.STRING }
              }
            }
          },
          recommendedDrugs: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                class: { type: Type.STRING },
                classDescription: { type: Type.STRING },
                dosage: { type: Type.STRING },
                mechanism: { type: Type.STRING }
              }
            }
          },
          followUpQuestions: { type: Type.ARRAY, items: { type: Type.STRING } },
          lifestyleAdvice: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["possibleDiagnoses", "recommendedDrugs", "lifestyleAdvice"]
      }
    }
  });

  const rawText = response.text;
  if (!rawText) throw new Error("پاسخی دریافت نشد.");
  
  try {
    let cleanedText = rawText.trim();
    if (cleanedText.startsWith('\`\`\`')) {
      cleanedText = cleanedText.replace(/^\`\`\`json\n?/, '').replace(/\n?\`\`\`$/, '');
    }
    return JSON.parse(cleanedText);
  } catch (e) {
    throw new Error("خطا در پردازش داده‌های تشخیص بیماری.");
  }
};
