import { GoogleGenAI, Type } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";

// Initialize the GenAI client with correct environment variable and telemetry headers.
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { budget, audience, goals, product, location, platform } = body;

    if (!budget || !audience || !goals || !product) {
      return NextResponse.json(
        { error: "جميع الحقول الأساسية (الميزانية، الجمهور، الأهداف، المنتج) مطلوبة." },
        { status: 400 }
      );
    }

    // Build a precise instruction prompt for the model in Arabic to act as an expert Media Buyer.
    const systemInstruction = `أنت خبير ميديا باينغ محترف (Elite Media Buyer) ومستشار تسويق رقمي متخصص في الأسواق العربية والخليجية.
مهمتك هي تحليل تفاصيل المنتج أو الخدمة، الميزانية، الجمهور المستهدف المبدئي، والأهداف الإعلانية، ومن ثم صياغة استراتيجية إعلانية متكاملة ومفصلة وقابلة للتطبيق فوراً.
يجب أن تركز الاستراتيجية على تحقيق أعلى معدل تحويل وأفضل عائد على الاستثمار (ROI).
التزم بتقديم الرد باللغة العربية الفصحى المبسطة والقوية والمناسبة للهجة السوق المستهدف إذا تطلب الأمر (مثل الخليجية أو المصرية أو الشامية).
يجب أن تكون الاقتراحات واقعية وعملية ومطابقة لأحدث خوارزميات المنصة الإعلانية المحددة.`;

    const userPrompt = `يرجى التخطيط لحملة إعلانية متكاملة بناءً على المعطيات التالية:
1. اسم ومجال المنتج أو الخدمة: ${product}
2. الميزانية المحددة: ${budget}
3. الجمهور المستهدف المبدئي: ${audience}
4. الأهداف التحويلية للحملة: ${goals}
5. الموقع الجغرافي المستهدف: ${location || "غير محدد بدقة، اختر الأنسب للمنتج"}
6. المنصة الإعلانية المفضلة: ${platform || "فيسبوك وإنستغرام (Meta)"}

قم بصياغة خطة الميديا باينغ المتكاملة وحوّلها إلى الهيكل المالي والتنظيمي المناسب. يرجى ملء كافة تفاصيل الاستهداف التفصيلي (الاهتمامات، السلوكيات، الاستثناءات) وكتابة 3 خيارات كابشن إبداعية ووضع سيناريوهات للرد على التعليقات ورسائل المسنجر واستراتيجية إغلاق الصفحات والمبيعات.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["campaignSummary", "targeting", "campaignSetup", "captions", "replies", "salesClosing"],
          properties: {
            campaignSummary: {
              type: Type.STRING,
              description: "ملخص الخبير الاستراتيجي للحملة ونظرة عامة على فرص النجاح."
            },
            targeting: {
              type: Type.OBJECT,
              required: ["demographics", "detailedTargeting", "lookalikeSuggestions"],
              properties: {
                demographics: {
                  type: Type.OBJECT,
                  required: ["age", "gender", "locations", "languages"],
                  properties: {
                    age: { type: Type.STRING, description: "الفئة العمرية المقترحة بدقة (مثال: 25-45)" },
                    gender: { type: Type.STRING, description: "الجنس المستهدف (رجال، نساء، أو كلاهما)" },
                    locations: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                      description: "المناطق أو المدن المحددة المقترحة للاستهداف"
                    },
                    languages: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                      description: "اللغات المقترحة للإعدادات (مثل العربية، الإنجليزية)"
                    }
                  }
                },
                detailedTargeting: {
                  type: Type.OBJECT,
                  required: ["interests", "behaviors", "exclusions"],
                  properties: {
                    interests: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                      description: "قائمة بالاهتمامات التفصيلية الدقيقة على المنصة باللغتين العربية والإنجليزية لسهولة البحث"
                    },
                    behaviors: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                      description: "قائمة بالسلوكيات الدقيقة (مثال: المتسوقون المتفاعلون Engaged Shoppers، مسافرو الأعمال، إلخ)"
                    },
                    exclusions: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                      description: "فئات يُنصح باستثنائها لتقليل الهدر (مثال: ميديا بايرز، أو أشخاص اشتروا مؤخراً)"
                    }
                  }
                },
                lookalikeSuggestions: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "اقتراحات لبناء الجماهير المشابهة (Lookalike Audiences) لاحقاً"
                }
              }
            },
            campaignSetup: {
              type: Type.OBJECT,
              required: ["campaignObjective", "budgetAllocation", "placements", "optimizationGoal"],
              properties: {
                campaignObjective: { type: Type.STRING, description: "الهدف الحملاتي الصحيح للمنصة (مثال: Sales، Leads، Conversions)" },
                budgetAllocation: {
                  type: Type.OBJECT,
                  required: ["testingPhase", "scalingPhase", "estimatedCPA"],
                  properties: {
                    testingPhase: { type: Type.STRING, description: "كيفية توزيع الميزانية في مرحلة الاختبار الأسبوعي الأولى" },
                    scalingPhase: { type: Type.STRING, description: "طريقة زيادة الميزانية والسكيلينغ عند نجاح الحملة" },
                    estimatedCPA: { type: Type.STRING, description: "تكلفة التحويل المتوقعة (Cost Per Acquisition) بناء على الميزانية والبلد" }
                  }
                },
                placements: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "أفضل مواضع الإعلانات المقترحة لزيادة التحويل (مثال: Instagram Feed, Reels, Facebook Feed)"
                },
                optimizationGoal: { type: Type.STRING, description: "حدث التحويل الأمثل (Optimization Goal - مثال: Purchase, Complete Registration, Lead)" }
              }
            },
            captions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: ["type", "hook", "body", "cta"],
                properties: {
                  type: { type: Type.STRING, description: "نوع الكابشن (مثال: تفاعلي وجذاب، مباشر ومقنع، عاطفي/قصصي)" },
                  hook: { type: Type.STRING, description: "الخطاف أو السطر الأول الجذاب والمثير للانتباه" },
                  body: { type: Type.STRING, description: "جسم الإعلان المفصل المستند إلى الفوائد ومميزات العرض مع الرموز التعبيرية المناسبة" },
                  cta: { type: Type.STRING, description: "الدعوة الواضحة لاتخاذ إجراء (CTA)" }
                }
              },
              description: "3 خيارات كابشن إعلاني مبتكرة ومختلفة الأساليب التسويقية لتجربتها في مرحلة الـ testing"
            },
            replies: {
              type: Type.OBJECT,
              required: ["commentReplies", "messengerReplies"],
              properties: {
                commentReplies: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    required: ["commentScenario", "replyText"],
                    properties: {
                      commentScenario: { type: Type.STRING, description: "سيناريو تعليق متوقع من العملاء (مثال: الاستفسار عن السعر، الاستفسار عن التوصيل، التشكيك)" },
                      replyText: { type: Type.STRING, description: "نص الرد التفاعلي والذكي العام لدفع العميل للرسائل الخاصة" }
                    }
                  },
                  description: "سيناريوهات الرد على التعليقات العامة على المنشورات"
                },
                messengerReplies: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    required: ["userScenario", "replyText"],
                    properties: {
                      userScenario: { type: Type.STRING, description: "رسالة العميل المتوقعة في الخاص" },
                      replyText: { type: Type.STRING, description: "الرد الاحترافي، المقنع، والسريع الذي يقود العميل لاتخاذ قرار الشراء فوراً" }
                    }
                  },
                  description: "سيناريوهات المحادثات والردود في المسنجر / الخاص"
                }
              }
            },
            salesClosing: {
              type: Type.OBJECT,
              required: ["steps", "objectionHandling"],
              properties: {
                steps: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    required: ["title", "description"],
                    properties: {
                      title: { type: Type.STRING, description: "اسم خطوة التواصل / التسكير" },
                      description: { type: Type.STRING, description: "نصائح وإرشادات للقيام بالخطوة بنجاح (مثال: تجميع البيانات، خلق الاستعجال، خدمة ما بعد البيع)" }
                    }
                  },
                  description: "استراتيجية إتمام المبيع (Sales Closing) خطوة بخطوة والتواصل السليم"
                },
                objectionHandling: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    required: ["objection", "response"],
                    properties: {
                      objection: { type: Type.STRING, description: "الاعتراض الشائع من العميل (مثال: السعر مرتفع، التوصيل غالي، أريد التفكير)" },
                      response: { type: Type.STRING, description: "الرد الإقناعي والتغلب على هذا الاعتراض بذكاء" }
                    }
                  },
                  description: "تفنيد الاعتراضات الشائعة وكيفية الرد عليها لضمان عدم ضياع العميل"
                }
              }
            }
          }
        }
      }
    });

    const textResponse = response.text;
    if (!textResponse) {
      throw new Error("Empty response received from Gemini.");
    }

    const data = JSON.parse(textResponse);
    return NextResponse.json(data);
  } catch (error: any) {
    console.error("Gemini Generation Error:", error);
    return NextResponse.json(
      { error: "حدث خطأ أثناء إعداد الخطة التسويقية الإعلانية: " + error.message },
      { status: 500 }
    );
  }
}
