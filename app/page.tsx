"use client";

import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Target, 
  DollarSign, 
  Users, 
  Award, 
  Sparkles, 
  TrendingUp, 
  MessageSquare, 
  Send, 
  Copy, 
  Check, 
  ArrowRight, 
  RotateCcw, 
  Save, 
  History, 
  Trash2, 
  Download, 
  Plus, 
  AlertCircle, 
  HelpCircle, 
  BookOpen, 
  MapPin, 
  Laptop, 
  CheckCircle2, 
  Eye,
  ChevronRight,
  Calculator,
  ThumbsUp
} from "lucide-react";

// Types matching the API response structure
interface DemographicInfo {
  age: string;
  gender: string;
  locations: string[];
  languages: string[];
}

interface DetailedTargeting {
  interests: string[];
  behaviors: string[];
  exclusions: string[];
}

interface TargetingStrategy {
  demographics: DemographicInfo;
  detailedTargeting: DetailedTargeting;
  lookalikeSuggestions: string[];
}

interface BudgetAllocation {
  testingPhase: string;
  scalingPhase: string;
  estimatedCPA: string;
}

interface CampaignSetup {
  campaignObjective: string;
  budgetAllocation: budgetAllocationInfo;
  placements: string[];
  optimizationGoal: string;
}

interface budgetAllocationInfo {
  testingPhase: string;
  scalingPhase: string;
  estimatedCPA: string;
}

interface CaptionOption {
  type: string;
  hook: string;
  body: string;
  cta: string;
}

interface CommentReply {
  commentScenario: string;
  replyText: string;
}

interface MessengerReply {
  userScenario: string;
  replyText: string;
}

interface RepliesStrategy {
  commentReplies: CommentReply[];
  messengerReplies: MessengerReply[];
}

interface ClosingStep {
  title: string;
  description: string;
}

interface ObjectionHandler {
  objection: string;
  response: string;
}

interface SalesClosingStrategy {
  steps: ClosingStep[];
  objectionHandling: ObjectionHandler[];
}

interface CampaignPlan {
  id?: string;
  savedName?: string;
  savedAt?: string;
  campaignSummary: string;
  targeting: TargetingStrategy;
  campaignSetup: CampaignSetup;
  captions: CaptionOption[];
  replies: RepliesStrategy;
  salesClosing: SalesClosingStrategy;
}

// Predefined Conversion Goals
const PRESET_GOALS = [
  { id: "leads", title: "تجميع بيانات العملاء (Leads)", desc: "كسب أرقام الهواتف والتسجيلات المهتمة بالخدمة", icon: Users },
  { id: "messenger", title: "مبيعات المحادثات (Messages)", desc: "توجيه العملاء للشراء مباشرة عبر مسنجر وواتساب", icon: MessageSquare },
  { id: "website_sales", title: "مبيعات الموقع الإلكتروني (Sales)", desc: "إتمام الشراء والدفع مباشرة داخل المتجر الإلكتروني", icon: Target },
  { id: "brand_awareness", title: "التفاعل والوعي (Engagement)", desc: "زيادة انتشار العلامة التجارية ونسب المشاهدات والتعليقات", icon: Sparkles }
];

// Predefined Platforms
const PLATFORMS = [
  { id: "meta", title: "فيسبوك وإنستغرام (Meta)", color: "from-blue-600 to-pink-500" },
  { id: "tiktok", title: "تيك توك (TikTok)", color: "from-black to-zinc-800" },
  { id: "snapchat", title: "سناب شات (Snapchat)", color: "from-yellow-400 to-yellow-500" },
  { id: "google", title: "إعلانات جوجل (Google)", color: "from-red-500 to-blue-500" }
];

export default function MediaBuyingPage() {
  // Form State
  const [product, setProduct] = useState("");
  const [budget, setBudget] = useState("");
  const [budgetCurrency, setBudgetCurrency] = useState("USD");
  const [budgetPeriod, setBudgetPeriod] = useState("daily");
  const [audience, setAudience] = useState("");
  const [goals, setGoals] = useState("");
  const [location, setLocation] = useState("");
  const [platform, setPlatform] = useState("meta");

  // App Control States
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [campaignPlan, setCampaignPlan] = useState<CampaignPlan | null>(null);
  const [activeTab, setActiveTab] = useState<"targeting" | "captions" | "replies" | "sales" | "budget">("targeting");
  const [copiedStates, setCopiedStates] = useState<{ [key: string]: boolean }>({});
  const [error, setError] = useState<string | null>(null);

  // Simulated Elements States
  const [selectedCaptionIndex, setSelectedCaptionIndex] = useState(0);
  const [simulatedProfileName, setSimulatedProfileName] = useState("");
  const [simulatedImageSeed, setSimulatedImageSeed] = useState("creative");
  const [activeCommentIndex, setActiveCommentIndex] = useState(0);
  const [activeMessengerIndex, setActiveMessengerIndex] = useState(0);
  const [flippedObjectionIndex, setFlippedObjectionIndex] = useState<number | null>(null);

  // History / Saved Campaigns State
  const [savedPlans, setSavedPlans] = useState<CampaignPlan[]>(() => {
    if (typeof window !== "undefined") {
      const plans = localStorage.getItem("saved_media_buying_campaigns");
      if (plans) {
        try {
          return JSON.parse(plans);
        } catch (e) {
          console.error("Error reading from localStorage:", e);
        }
      }
    }
    return [];
  });
  const [planToSaveName, setPlanToSaveName] = useState("");
  const [showSaveModal, setShowSaveModal] = useState(false);

  // Loading Messages Rotation
  const loadingMessages = [
    "جاري تحليل تفاصيل المنتج وفهم الميزة التنافسية...",
    "جاري دراسة الجمهور المستهدف وتحديد الاهتمامات الدقيقة لتقليل هدر الإعلانات...",
    "جاري صياغة الاستهداف الاستراتيجي والخوارزميات الأفضل للمنصة المحددة...",
    "جاري كتابة 3 خيارات كابشن إعلاني بنصوص تسويقية مقنعة تجذب الانتباه للوهلة الأولى...",
    "جاري إعداد خطة الردود الجاهزة على التعليقات ورسائل الخاص لزيادة المبيعات...",
    "جاري وضع تكتيكات تسكير المبيعات (Sales Closing) والتعامل مع اعتراضات العملاء..."
  ];

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isLoading) {
      interval = setInterval(() => {
        setLoadingStep((prev) => (prev + 1) % loadingMessages.length);
      }, 3500);
    } else {
      setTimeout(() => {
        setLoadingStep(0);
      }, 0);
    }
    return () => clearInterval(interval);
  }, [isLoading, loadingMessages.length]);

  // Quick fill defaults to make testing amazing
  const handleQuickFill = (type: "perfume" | "course" | "clothing") => {
    if (type === "perfume") {
      setProduct("براند عطور شرقية وفرنسية فاخرة (عطور رجالية ثقيلة وعطور نسائية هادئة مع بخور فاخر)");
      setBudget("50");
      setBudgetCurrency("USD");
      setBudgetPeriod("daily");
      setAudience("رجال ونساء مهتمين بالروائح الشرقية الفخمة والمناسبات والأناقة الشخصية، طبقة متوسطة لمرتفعة");
      setGoals("مبيعات مباشرة عبر المحادثات والرسائل على الواتساب والمسنجر لإتمام الطلب يدوياً");
      setLocation("المملكة العربية السعودية (الرياض، جدة، المنطقة الشرقية)");
      setPlatform("meta");
    } else if (type === "course") {
      setProduct("أكاديمية تعليم البرمجة والروبوتات للأطفال من عمر 7 إلى 15 سنة عبر الإنترنت (حصص تفاعلية مباشرة مع مهندسين)");
      setBudget("30");
      setBudgetCurrency("USD");
      setBudgetPeriod("daily");
      setAudience("الآباء والأمهات الذين لديهم أطفال مهتمون بالتكنولوجيا والتعليم الحديث، يبحثون عن مهارات المستقبل لأبنائهم");
      setGoals("تجميع بيانات أولياء الأمور الراغبين في حجز حصة تجريبية مجانية (Leads)");
      setLocation("الإمارات العربية المتحدة، قطر، والكويت");
      setPlatform("meta");
    } else {
      setProduct("متجر إلكتروني لملابس الأطفال والرضع المصنوعة من القطن العضوي 100% والصديقة للبشرة الحساسة");
      setBudget("1000");
      setBudgetCurrency("USD");
      setBudgetPeriod("lifetime");
      setAudience("الأمهات الجديدات، الحوامل في الأشهر الأخيرة، ومهتمات بالصحة والمنتجات الطبيعية للأطفال والرضع");
      setGoals("مبيعات وشراء مباشر من خلال الموقع الإلكتروني (تخفيضات 20% على أول طلب)");
      setLocation("جمهورية مصر العربية (القاهرة، الجيزة، الإسكندرية)");
      setPlatform("meta");
    }
  };

  // Submit form to API
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product || !budget || !audience || !goals) {
      setError("الرجاء ملء كافة الحقول الأساسية لإعداد الخطة بشكل دقيق.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setCampaignPlan(null);

    try {
      const formattedBudget = `${budget} ${budgetCurrency} (${budgetPeriod === "daily" ? "يومياً" : "إجمالي الحملة"})`;
      const response = await fetch("/app/api/gemini/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          budget: formattedBudget,
          audience,
          goals,
          product,
          location,
          platform: PLATFORMS.find(p => p.id === platform)?.title || platform
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "فشل الاتصال بالخادم. يرجى المحاولة لاحقاً.");
      }

      setCampaignPlan(data);
      // Generate default profile name based on product
      const defaultName = product.split("(")[0].trim().substring(0, 25);
      setSimulatedProfileName(defaultName || "صفحتك الإعلانية");
      // Change seed of placeholder image to match product type
      setSimulatedImageSeed(encodeURIComponent(product.substring(0, 10)));
      setActiveTab("targeting");
    } catch (err: any) {
      setError(err.message || "حدث خطأ غير متوقع.");
    } finally {
      setIsLoading(false);
    }
  };

  // Copy to clipboard helper
  const handleCopyToClipboard = (text: string, elementId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedStates(prev => ({ ...prev, [elementId]: true }));
    setTimeout(() => {
      setCopiedStates(prev => ({ ...prev, [elementId]: false }));
    }, 2000);
  };

  // Save active plan to history
  const handleSavePlan = () => {
    if (!campaignPlan) return;
    const nameToUse = planToSaveName.trim() || `حملة: ${product.substring(0, 25)}...`;
    
    const newPlan: CampaignPlan = {
      ...campaignPlan,
      id: Date.now().toString(),
      savedName: nameToUse,
      savedAt: new Date().toLocaleDateString("ar-EG", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      })
    };

    const updated = [newPlan, ...savedPlans];
    setSavedPlans(updated);
    localStorage.setItem("saved_media_buying_campaigns", JSON.stringify(updated));
    setShowSaveModal(false);
    setPlanToSaveName("");
    // Visual feedback
    alert("تم حفظ خطة الحملة بنجاح في سجل المحفوظات المحلي!");
  };

  // Delete saved plan
  const handleDeletePlan = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("هل أنت متأكد من رغبتك في حذف هذه الخطة المحفوظة؟")) {
      const updated = savedPlans.filter(p => p.id !== id);
      setSavedPlans(updated);
      localStorage.setItem("saved_media_buying_campaigns", JSON.stringify(updated));
    }
  };

  // Download entire campaign as beautiful formatted text file
  const handleExportAsText = () => {
    if (!campaignPlan) return;

    let text = `=========================================
مخطط حملة ميديا باينغ متكامل ومستشار مبيعات
تم توليده بواسطة: مساعد الميديا باينغ الإعلاني الذكي
التاريخ: ${new Date().toLocaleDateString("ar-EG")}
=========================================\n\n`;

    text += `■ ملخص الحملة الإستراتيجي:\n${campaignPlan.campaignSummary}\n\n`;
    text += `=========================================\n`;
    text += `1. استراتيجية الجمهور والاستهداف (Targeting Strategy)\n`;
    text += `=========================================\n`;
    text += `- الفئة العمرية: ${campaignPlan.targeting.demographics.age}\n`;
    text += `- الجنس: ${campaignPlan.targeting.demographics.gender}\n`;
    text += `- الاستهداف الجغرافي: ${campaignPlan.targeting.demographics.locations.join(" ، ")}\n`;
    text += `- لغات الحسابات: ${campaignPlan.targeting.demographics.languages.join(" ، ")}\n\n`;
    
    text += `• الاهتمامات التفصيلية المقترحة (Interests):\n`;
    campaignPlan.targeting.detailedTargeting.interests.forEach(i => text += `   - ${i}\n`);
    text += `\n• السلوكيات المستهدفة (Behaviors):\n`;
    campaignPlan.targeting.detailedTargeting.behaviors.forEach(b => text += `   - ${b}\n`);
    text += `\n• الاستثناءات لتقليل الهدر (Exclusions):\n`;
    campaignPlan.targeting.detailedTargeting.exclusions.forEach(ex => text += `   - ${ex}\n`);
    text += `\n• اقتراحات الجماهير المشابهة (Lookalike):\n`;
    campaignPlan.targeting.lookalikeSuggestions.forEach(l => text += `   - ${l}\n`);

    text += `\n=========================================\n`;
    text += `2. إعداد وهيكلة الحملة الإعلانية (Campaign Setup)\n`;
    text += `=========================================\n`;
    text += `- هدف الحملة على المنصة: ${campaignPlan.campaignSetup.campaignObjective}\n`;
    text += `- تحسين هدف التحويل: ${campaignPlan.campaignSetup.optimizationGoal}\n`;
    text += `- مواضع الإعلانات المفضلة: ${campaignPlan.campaignSetup.placements.join(" ، ")}\n\n`;
    text += `• توزيع الميزانية:\n`;
    text += `   - مرحلة الاختبار: ${campaignPlan.campaignSetup.budgetAllocation.testingPhase}\n`;
    text += `   - مرحلة التوسيع (Scaling): ${campaignPlan.campaignSetup.budgetAllocation.scalingPhase}\n`;
    text += `   - تكلفة التحويل المتوقعة (CPA): ${campaignPlan.campaignSetup.budgetAllocation.estimatedCPA}\n`;

    text += `\n=========================================\n`;
    text += `3. نصوص الإعلانات والكابشنز المقترحة (Ad Copies)\n`;
    text += `=========================================\n`;
    campaignPlan.captions.forEach((cap, idx) => {
      text += `--- الخيار رقم [${idx + 1}] - نوع الإسلوب: ${cap.type} ---\n`;
      text += `[الخطاف الأول / السطر الأول]:\n${cap.hook}\n\n`;
      text += `[جسم الإعلان]:\n${cap.body}\n\n`;
      text += `[النداء للتفاعل والطلب - CTA]:\n${cap.cta}\n\n`;
    });

    text += `=========================================\n`;
    text += `4. استراتيجية الردود التفاعلية على التعليقات والرسائل\n`;
    text += `=========================================\n`;
    text += `• أولاً: الرد على التعليقات العامة (Comments Reply):\n`;
    campaignPlan.replies.commentReplies.forEach(c => {
      text += `- السيناريو: ${c.commentScenario}\n`;
      text += `  الرد المقترح: ${c.replyText}\n\n`;
    });
    
    text += `• ثانياً: سيناريوهات المحادثات على الخاص (Messenger / DM):\n`;
    campaignPlan.replies.messengerReplies.forEach(m => {
      text += `- العميل يكتب: ${m.userScenario}\n`;
      text += `  رد فريق المبيعات: ${m.replyText}\n\n`;
    });

    text += `=========================================\n`;
    text += `5. دليل إتمام المبيعات وتفنيد الاعتراضات (Sales Closing & Objection Handling)\n`;
    text += `=========================================\n`;
    text += `• خطوات التواصل وإغلاق الطلب بنجاح:\n`;
    campaignPlan.salesClosing.steps.forEach(s => {
      text += `- ${s.title}:\n  ${s.description}\n\n`;
    });
    
    text += `• تفنيد أقوى اعتراضات العملاء بنجاح:\n`;
    campaignPlan.salesClosing.objectionHandling.forEach(obj => {
      text += `- اعتراض العميل: "${obj.objection}"\n`;
      text += `  الرد المقنع لإنقاذ المبيع: ${obj.response}\n\n`;
    });

    text += `=========================================\n`;
    text += `شكراً لاستخدامك مساعد الميديا باينغ الإعلاني الذكي!\n`;
    text += `=========================================`;

    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `خطة_الميديا_باينغ_${product.substring(0, 15).replace(/\s+/g, "_")}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Render Page Content
  return (
    <div dir="rtl" className="min-h-screen bg-slate-50/50 text-slate-900 font-sans antialiased selection:bg-violet-100 selection:text-violet-950 pb-20">
      
      {/* Dynamic Header */}
      <header className="bg-white border-b border-slate-200/80 sticky top-0 z-40 backdrop-blur-md bg-white/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-violet-600 text-white rounded-xl shadow-md shadow-violet-200">
              <Target className="w-6 h-6 animate-pulse" id="header-logo" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
                مخطط الميديا باينغ الذكي
                <span className="hidden md:inline px-2 py-0.5 text-[10px] font-semibold bg-violet-100 text-violet-700 rounded-full border border-violet-200">
                  مُدعم بـ Gemini AI
                </span>
              </h1>
              <p className="text-xs text-slate-500 hidden sm:block">صناعة الحملات الإعلانية، الاستهداف، الكابشن وطرق الرد المبيعي</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {savedPlans.length > 0 && (
              <button 
                onClick={() => {
                  // Scroll to history or show sidebar
                  const historySec = document.getElementById("history-section");
                  if (historySec) historySec.scrollIntoView({ behavior: "smooth" });
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-slate-700 hover:text-slate-900 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"
                id="btn-scroll-history"
              >
                <History className="w-3.5 h-3.5" />
                <span>المحفوظات ({savedPlans.length})</span>
              </button>
            )}
            
            {campaignPlan && (
              <button
                onClick={() => {
                  setCampaignPlan(null);
                  setActiveTab("targeting");
                }}
                className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-violet-700 hover:text-violet-800 bg-violet-50 rounded-lg hover:bg-violet-100 transition-colors border border-violet-100"
                id="btn-new-campaign"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>حملة جديدة</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        
        {/* Intro Banner */}
        <AnimatePresence mode="wait">
          {!campaignPlan && !isLoading && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-gradient-to-r from-slate-900 to-violet-950 text-white rounded-2xl p-6 md:p-8 mb-8 shadow-xl relative overflow-hidden"
              id="intro-banner"
            >
              <div className="absolute top-0 right-0 w-96 h-96 bg-violet-500/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
              <div className="absolute bottom-0 left-0 w-80 h-80 bg-emerald-500/5 rounded-full blur-2xl -ml-20 -mb-20"></div>

              <div className="relative z-10 max-w-3xl">
                <div className="inline-flex items-center gap-1 px-3 py-1 bg-violet-500/20 text-violet-200 rounded-full text-xs font-medium border border-violet-500/30 mb-4">
                  <Sparkles className="w-3 h-3 text-violet-300" />
                  <span>المستشار الذكي للميديا باينغ والمبيعات</span>
                </div>
                <h2 className="text-2xl md:text-4xl font-extrabold tracking-tight mb-3">
                  خطط حملتك الإعلانية بدقة ميديا باير خبير!
                </h2>
                <p className="text-sm md:text-base text-slate-300 mb-6 leading-relaxed">
                  اكتب تفاصيل منتجك أو خدمتك، وحدد الميزانية والأهداف الإعلانية التحويلية، وسيقوم الذكاء الاصطناعي بصياغة خطة استهداف دقيقة بالاهتمامات والسلوكيات، وكتابة الكابشنز التسويقية المحفزة، مع تزويدك بـ سيناريوهات الردود المبيعية للتعليقات ورسائل الخاص لإتمام عمليات البيع باحترافية.
                </p>

                {/* Quick Fills */}
                <div className="flex flex-wrap items-center gap-2 pt-2">
                  <span className="text-xs text-slate-400 font-medium ml-1">أمثلة جاهزة للتجربة الفورية:</span>
                  <button 
                    onClick={() => handleQuickFill("perfume")}
                    className="px-3 py-1.5 text-xs bg-white/10 hover:bg-white/20 text-white rounded-lg transition-all border border-white/10 flex items-center gap-1 hover:scale-105"
                    id="btn-quick-perfume"
                  >
                    🌸 متجر عطور فاخرة
                  </button>
                  <button 
                    onClick={() => handleQuickFill("course")}
                    className="px-3 py-1.5 text-xs bg-white/10 hover:bg-white/20 text-white rounded-lg transition-all border border-white/10 flex items-center gap-1 hover:scale-105"
                    id="btn-quick-course"
                  >
                    🤖 أكاديمية برمجة للأطفال
                  </button>
                  <button 
                    onClick={() => handleQuickFill("clothing")}
                    className="px-3 py-1.5 text-xs bg-white/10 hover:bg-white/20 text-white rounded-lg transition-all border border-white/10 flex items-center gap-1 hover:scale-105"
                    id="btn-quick-clothing"
                  >
                    👶 ملابس أطفال قطنية
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* LOADING STATE SCREEN */}
        <AnimatePresence>
          {isLoading && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="bg-white border border-slate-200 rounded-2xl p-8 md:p-12 text-center shadow-lg max-w-2xl mx-auto my-12"
              id="loading-screen"
            >
              <div className="relative inline-flex items-center justify-center mb-6">
                <div className="w-16 h-16 rounded-full border-4 border-violet-100 border-t-violet-600 animate-spin"></div>
                <Target className="w-6 h-6 text-violet-600 absolute" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">جاري بناء وتخطيط حملتك الإعلانية بدقة...</h3>
              <p className="text-slate-500 text-sm max-w-md mx-auto mb-6">الذكاء الاصطناعي يحلل بيانات السوق والجمهور ليصمم لك استراتيجية إعلانية متكاملة ومعدلات تحويل مبيعية مرتفعة.</p>
              
              {/* Dynamic steps tracker */}
              <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 max-w-md mx-auto text-right">
                <div className="flex items-center gap-2 mb-3">
                  <span className="w-2 h-2 rounded-full bg-violet-600 animate-ping"></span>
                  <span className="text-xs font-bold text-violet-700 uppercase tracking-wide">الخطوة الحالية:</span>
                </div>
                <motion.p 
                  key={loadingStep}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  className="text-slate-800 text-sm font-medium leading-relaxed"
                >
                  {loadingMessages[loadingStep]}
                </motion.p>
              </div>

              {/* Simulated Progress bar */}
              <div className="w-full bg-slate-100 rounded-full h-1.5 mt-8 max-w-md mx-auto overflow-hidden">
                <motion.div 
                  initial={{ width: "0%" }}
                  animate={{ width: "100%" }}
                  transition={{ duration: 18, ease: "easeInOut" }}
                  className="bg-violet-600 h-1.5 rounded-full"
                ></motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* INPUT FORM */}
        <AnimatePresence mode="wait">
          {!campaignPlan && !isLoading && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-8"
            >
              {/* Main Inputs Form */}
              <div className="lg:col-span-2 bg-white border border-slate-200/80 rounded-2xl p-6 md:p-8 shadow-sm">
                <div className="flex items-center gap-3 mb-6 border-b border-slate-100 pb-4">
                  <div className="p-2 bg-violet-50 text-violet-600 rounded-lg">
                    <Target className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">إدخال تفاصيل الحملة الإعلانية</h3>
                    <p className="text-xs text-slate-500">يرجى ملء الحقول لتزويد الذكاء الاصطناعي بالبيانات الصحيحة لحملتك</p>
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Error Notification */}
                  {error && (
                    <div className="bg-red-50 border border-red-200 text-red-800 rounded-xl p-4 flex items-start gap-2.5 text-sm">
                      <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold">تنبيه: </span>
                        {error}
                      </div>
                    </div>
                  )}

                  {/* 1. Product/Service Description */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-800 mb-1.5 flex items-center justify-between">
                      <span>المنتج أو الخدمة المقدمة بالتفصيل <span className="text-red-500">*</span></span>
                      <span className="text-[11px] text-slate-400 font-normal">اسم ومواصفات ما تريد تسويقه</span>
                    </label>
                    <textarea
                      required
                      value={product}
                      onChange={(e) => setProduct(e.target.value)}
                      placeholder="مثال: متجر عطور شرقية وغربية فاخرة، يتميز بثبات يدوم 48 ساعة وعروض زجاجتين عطر بخصم 30% مع شحن سريع مجاني."
                      rows={3}
                      className="w-full px-4 py-3 bg-slate-50/60 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-violet-500/20 focus:border-violet-600 transition-all text-sm leading-relaxed text-slate-800 placeholder-slate-400 outline-none"
                      id="input-product"
                    />
                  </div>

                  {/* 2. Budget Details */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="md:col-span-1">
                      <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                        الميزانية المحددة <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <input
                          required
                          type="number"
                          min="5"
                          value={budget}
                          onChange={(e) => setBudget(e.target.value)}
                          placeholder="مثال: 50"
                          className="w-full pl-4 pr-10 py-2.5 bg-slate-50/60 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-violet-500/20 focus:border-violet-600 transition-all text-sm text-slate-800 placeholder-slate-400 outline-none font-semibold"
                          id="input-budget"
                        />
                        <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                          <DollarSign className="w-4 h-4 text-slate-400" />
                        </div>
                      </div>
                    </div>

                    <div className="md:col-span-1">
                      <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                        العملة المستخدمة
                      </label>
                      <select
                        value={budgetCurrency}
                        onChange={(e) => setBudgetCurrency(e.target.value)}
                        className="w-full px-4 py-2.5 bg-slate-50/60 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-violet-500/20 focus:border-violet-600 transition-all text-sm text-slate-800 outline-none"
                        id="select-currency"
                      >
                        <option value="USD">دولار أمريكي (USD)</option>
                        <option value="SAR">ريال سعودي (SAR)</option>
                        <option value="AED">درهم إماراتي (AED)</option>
                        <option value="EGP">جنيه مصري (EGP)</option>
                        <option value="KWD">دينار كويتي (KWD)</option>
                        <option value="QAR">ريال قطري (QAR)</option>
                      </select>
                    </div>

                    <div className="md:col-span-1">
                      <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                        دورة الميزانية
                      </label>
                      <div className="flex bg-slate-100 p-1 rounded-xl">
                        <button
                          type="button"
                          onClick={() => setBudgetPeriod("daily")}
                          className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${budgetPeriod === "daily" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}
                          id="btn-period-daily"
                        >
                          يومياً
                        </button>
                        <button
                          type="button"
                          onClick={() => setBudgetPeriod("lifetime")}
                          className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${budgetPeriod === "lifetime" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}
                          id="btn-period-lifetime"
                        >
                          إجمالي الحملة
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* 3. Target Audience Concept */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-800 mb-1.5 flex items-center justify-between">
                      <span>الجمهور المستهدف المبدئي <span className="text-red-500">*</span></span>
                      <span className="text-[11px] text-slate-400 font-normal">من هم عملاؤك المثاليون؟</span>
                    </label>
                    <textarea
                      required
                      value={audience}
                      onChange={(e) => setAudience(e.target.value)}
                      placeholder="مثال: النساء المتزوجات والفتيات المقبلات على الزواج، المهتمات بالطهي وأدوات المطبخ الفخمة، من عمر 25 إلى 50 سنة."
                      rows={2}
                      className="w-full px-4 py-3 bg-slate-50/60 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-violet-500/20 focus:border-violet-600 transition-all text-sm leading-relaxed text-slate-800 placeholder-slate-400 outline-none"
                      id="input-audience"
                    />
                  </div>

                  {/* 4. Conversion Campaign Goals Selector */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-800 mb-2.5">
                      الأهداف التحويلية للحملة الإعلانية <span className="text-red-500">*</span>
                    </label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {PRESET_GOALS.map((preset) => {
                        const IconComponent = preset.icon;
                        const isSelected = goals.includes(preset.title) || goals === preset.title;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => setGoals(preset.title)}
                            className={`p-3.5 rounded-xl border text-right transition-all flex items-start gap-3 hover:scale-[1.01] ${isSelected ? "bg-violet-50 border-violet-300 ring-2 ring-violet-500/10" : "bg-white border-slate-200 hover:border-slate-300"}`}
                            id={`btn-goal-${preset.id}`}
                          >
                            <div className={`p-2 rounded-lg shrink-0 mt-0.5 ${isSelected ? "bg-violet-600 text-white" : "bg-slate-100 text-slate-500"}`}>
                              <IconComponent className="w-4 h-4" />
                            </div>
                            <div>
                              <div className="font-bold text-slate-900 text-xs sm:text-sm">{preset.title}</div>
                              <div className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">{preset.desc}</div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                    {/* Custom goal input */}
                    <input
                      type="text"
                      value={goals}
                      onChange={(e) => setGoals(e.target.value)}
                      placeholder="أو اكتب هدف مخصص هنا..."
                      className="w-full mt-2.5 px-4 py-2.5 bg-slate-50/60 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-violet-500/20 focus:border-violet-600 transition-all text-sm text-slate-800 placeholder-slate-400 outline-none"
                      id="input-custom-goal"
                    />
                  </div>

                  {/* 5. Geographic Location */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-800 mb-1.5 flex items-center justify-between">
                      <span>الموقع الجغرافي المستهدف</span>
                      <span className="text-[11px] text-slate-400 font-normal">اختياري</span>
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="مثال: الرياض وجدة، المنطقة الغربية بالسعودية، القاهرة والإسكندرية"
                        className="w-full pl-4 pr-10 py-2.5 bg-slate-50/60 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-violet-500/20 focus:border-violet-600 transition-all text-sm text-slate-800 placeholder-slate-400 outline-none"
                        id="input-location"
                      />
                      <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                        <MapPin className="w-4 h-4 text-slate-400" />
                      </div>
                    </div>
                  </div>

                  {/* 6. Ad Platform Selection */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-800 mb-2.5">
                      المنصة الإعلانية المفضلة
                    </label>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {PLATFORMS.map((plat) => {
                        const isSelected = platform === plat.id;
                        return (
                          <button
                            key={plat.id}
                            type="button"
                            onClick={() => setPlatform(plat.id)}
                            className={`p-3 rounded-xl border font-bold text-xs sm:text-sm text-center transition-all ${isSelected ? `bg-gradient-to-r ${plat.color} text-white border-transparent shadow-md` : "bg-white border-slate-200 hover:border-slate-300 text-slate-700"}`}
                            id={`btn-platform-${plat.id}`}
                          >
                            {plat.title.split("(")[0].trim()}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Submit Button */}
                  <div className="pt-4 border-t border-slate-100 flex justify-end">
                    <button
                      type="submit"
                      className="w-full sm:w-auto px-8 py-3.5 bg-violet-600 hover:bg-violet-700 text-white font-bold text-sm sm:text-base rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-violet-200 hover:scale-[1.01] active:scale-95"
                      id="btn-submit-form"
                    >
                      <Sparkles className="w-5 h-5 text-violet-200 animate-spin" />
                      <span>توليد خطة الميديا باينغ والكابشن</span>
                    </button>
                  </div>

                </form>
              </div>

              {/* Sidebar Info & History */}
              <div className="space-y-6">
                
                {/* Expert Guidance Card */}
                <div className="bg-gradient-to-br from-violet-900 to-indigo-950 text-white rounded-2xl p-6 shadow-md relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-32 h-32 bg-white/5 rounded-full blur-2xl -ml-10 -mt-10"></div>
                  <h4 className="text-base font-bold mb-3 flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-violet-300" />
                    سر الميديا باينغ الاحترافي
                  </h4>
                  <ul className="space-y-3.5 text-xs text-slate-200 leading-relaxed">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span><strong>الاستهداف الواسع الذكي:</strong> تميل خوارزميات ميتا وتيك توك الحالية إلى الاهتمامات الكبيرة والواسعة وتعتمد على محتوى الإعلان (الكابشن والريل) في فرز الجمهور.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span><strong>الخطاف المكتوب بدقة:</strong> أول ثانيتين في الكابشن أو الفيديو هما المسؤولان عن 80% من نجاح الإعلان واقناع العميل بالتوقف والمشاهدة.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span><strong>الردود السريعة:</strong> الرد على الرسائل في غضون 5 دقائق يزيد من معدل إتمام المبيعات بنسبة تفوق الـ 300% مقارنة بالرد المتأخر.</span>
                    </li>
                  </ul>
                </div>

                {/* Local History Campaigns */}
                <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm" id="history-section">
                  <h4 className="text-sm font-bold text-slate-900 mb-3.5 flex items-center gap-2">
                    <History className="w-4 h-4 text-slate-500" />
                    الحملات المحفوظة محلياً ({savedPlans.length})
                  </h4>

                  {savedPlans.length === 0 ? (
                    <div className="text-center py-6 border border-dashed border-slate-200 rounded-xl">
                      <HelpCircle className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                      <p className="text-xs text-slate-400">لا توجد حملات محفوظة حالياً.</p>
                      <p className="text-[10px] text-slate-400 mt-1">احفظ خططك لاحقاً لتتمكن من تصفحها بدون إنترنت.</p>
                    </div>
                  ) : (
                    <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
                      {savedPlans.map((plan) => (
                        <div
                          key={plan.id}
                          onClick={() => setCampaignPlan(plan)}
                          className="p-3 bg-slate-50 hover:bg-slate-100 border border-slate-100 rounded-xl cursor-pointer transition-all flex items-center justify-between group hover:border-slate-200"
                        >
                          <div className="min-w-0 flex-1 pl-2">
                            <div className="font-bold text-slate-800 text-xs truncate">{plan.savedName}</div>
                            <div className="text-[10px] text-slate-400 mt-1">{plan.savedAt}</div>
                          </div>
                          <div className="flex items-center gap-1 opacity-85 md:opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={(e) => handleDeletePlan(plan.id!, e)}
                              className="p-1.5 hover:bg-red-50 hover:text-red-600 text-slate-400 rounded-lg transition-colors"
                              title="حذف الخطة"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                            <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* OUTPUT INTERACTIVE DASHBOARD */}
        <AnimatePresence mode="wait">
          {campaignPlan && !isLoading && (
            <motion.div
              initial={{ opacity: 0, scale: 0.99 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.99 }}
              className="space-y-8"
              id="campaign-dashboard"
            >
              
              {/* Campaign Top Control Bar */}
              <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="px-2.5 py-0.5 text-xs font-semibold bg-emerald-100 text-emerald-800 rounded-full">
                      خطة جاهزة للتطبيق الفوري
                    </span>
                    <span className="px-2.5 py-0.5 text-xs font-semibold bg-slate-100 text-slate-800 rounded-full border border-slate-200 flex items-center gap-1">
                      <Laptop className="w-3 h-3" />
                      {platform === "meta" ? "ميتا (فيسبوك/إنستغرام)" : platform === "tiktok" ? "تيك توك" : platform === "snapchat" ? "سناب شات" : "جوجل إعلانات"}
                    </span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-slate-900 truncate">
                    استراتيجية الميديا باينغ لـ: {product.split("(")[0]}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">مبني للجمهور المستهدف والميزانية المقررة: {budget} {budgetCurrency}</p>
                </div>

                <div className="flex items-center gap-2 w-full md:w-auto shrink-0">
                  <button
                    onClick={() => setShowSaveModal(true)}
                    className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-all border border-slate-200"
                    id="btn-trigger-save-modal"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>حفظ الخطة</span>
                  </button>
                  <button
                    onClick={handleExportAsText}
                    className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-violet-600 hover:bg-violet-700 rounded-xl transition-all shadow-md shadow-violet-100"
                    id="btn-export-plan"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>تصدير كملف نصي</span>
                  </button>
                </div>
              </div>

              {/* Expert Executive Summary */}
              <div className="bg-violet-50/70 border border-violet-100/80 rounded-2xl p-5 md:p-6 shadow-sm">
                <div className="flex items-center gap-2.5 mb-3">
                  <div className="p-1.5 bg-violet-600 text-white rounded-lg">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <h4 className="font-bold text-violet-950 text-sm md:text-base">ملخص الخبير الاستراتيجي للميديا باينغ (Executive Summary)</h4>
                </div>
                <p className="text-slate-800 text-sm leading-relaxed font-medium">
                  {campaignPlan.campaignSummary}
                </p>
              </div>

              {/* Tab Navigation */}
              <div className="flex overflow-x-auto border-b border-slate-200 pb-px scrollbar-hide gap-1 bg-white p-1.5 rounded-xl border">
                <button
                  onClick={() => setActiveTab("targeting")}
                  className={`flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-bold rounded-lg shrink-0 transition-all ${activeTab === "targeting" ? "bg-slate-900 text-white shadow-sm" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"}`}
                  id="tab-btn-targeting"
                >
                  <Target className="w-4 h-4" />
                  <span>🎯 الجمهور والاستهداف</span>
                </button>
                <button
                  onClick={() => setActiveTab("captions")}
                  className={`flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-bold rounded-lg shrink-0 transition-all ${activeTab === "captions" ? "bg-slate-900 text-white shadow-sm" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"}`}
                  id="tab-btn-captions"
                >
                  <Send className="w-4 h-4" />
                  <span>✍️ الكابشن ومعاينة الإعلان</span>
                </button>
                <button
                  onClick={() => setActiveTab("replies")}
                  className={`flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-bold rounded-lg shrink-0 transition-all ${activeTab === "replies" ? "bg-slate-900 text-white shadow-sm" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"}`}
                  id="tab-btn-replies"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>💬 سيناريوهات الردود السريعة</span>
                </button>
                <button
                  onClick={() => setActiveTab("sales")}
                  className={`flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-bold rounded-lg shrink-0 transition-all ${activeTab === "sales" ? "bg-slate-900 text-white shadow-sm" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"}`}
                  id="tab-btn-sales"
                >
                  <Award className="w-4 h-4" />
                  <span>🤝 إغلاق المبيعات وتفنيد الاعتراضات</span>
                </button>
                <button
                  onClick={() => setActiveTab("budget")}
                  className={`flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-bold rounded-lg shrink-0 transition-all ${activeTab === "budget" ? "bg-slate-900 text-white shadow-sm" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"}`}
                  id="tab-btn-budget"
                >
                  <Calculator className="w-4 h-4" />
                  <span>📊 هيكل الحملة وميزانية السكيلينغ</span>
                </button>
              </div>

              {/* Dynamic Tabs Content */}
              <div className="min-h-[450px]">
                
                {/* TAB 1: TARGETING */}
                {activeTab === "targeting" && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="grid grid-cols-1 md:grid-cols-3 gap-6"
                    id="content-tab-targeting"
                  >
                    
                    {/* Demographics Card */}
                    <div className="md:col-span-1 bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-5">
                      <div className="border-b border-slate-100 pb-3">
                        <h4 className="font-bold text-slate-900 flex items-center gap-2">
                          <Users className="w-4.5 h-4.5 text-slate-500" />
                          المعلومات الديموغرافية
                        </h4>
                        <p className="text-[11px] text-slate-400 mt-0.5">التقسيم الجغرافي والعمري الأساسي</p>
                      </div>

                      <div className="space-y-4">
                        <div className="p-3 bg-slate-50 rounded-xl">
                          <div className="text-[11px] text-slate-400 font-medium mb-1">الفئة العمرية المقترحة</div>
                          <div className="text-sm font-bold text-slate-800">{campaignPlan.targeting.demographics.age} عاماً</div>
                        </div>

                        <div className="p-3 bg-slate-50 rounded-xl">
                          <div className="text-[11px] text-slate-400 font-medium mb-1">الجنس المفضل للاستهداف</div>
                          <div className="text-sm font-bold text-slate-800">{campaignPlan.targeting.demographics.gender}</div>
                        </div>

                        <div className="p-3 bg-slate-50 rounded-xl">
                          <div className="text-[11px] text-slate-400 font-medium mb-1 flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-slate-500" />
                            <span>المواقع المستهدفة بدقة</span>
                          </div>
                          <div className="flex flex-wrap gap-1.5 mt-1.5">
                            {campaignPlan.targeting.demographics.locations.map((loc, i) => (
                              <span key={i} className="px-2 py-0.5 text-xs bg-slate-200/80 text-slate-800 rounded font-bold">
                                {loc}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="p-3 bg-slate-50 rounded-xl">
                          <div className="text-[11px] text-slate-400 font-medium mb-1">اللغات المستخدمة في الحسابات</div>
                          <div className="flex flex-wrap gap-1.5 mt-1.5">
                            {campaignPlan.targeting.demographics.languages.map((lang, i) => (
                              <span key={i} className="px-2 py-0.5 text-xs bg-slate-200/80 text-slate-800 rounded font-bold">
                                {lang}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Detailed Targeting Card */}
                    <div className="md:col-span-2 bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-6">
                      <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
                        <div>
                          <h4 className="font-bold text-slate-900 flex items-center gap-2">
                            <Target className="w-4.5 h-4.5 text-violet-600" />
                            استراتيجية الاستهداف الاهتماماتي والسلوكي (Detailed Targeting)
                          </h4>
                          <p className="text-[11px] text-slate-400 mt-0.5">الاهتمامات والسلوكيات الدقيقة المطبقة في مدير الإعلانات</p>
                        </div>
                      </div>

                      {/* Interests */}
                      <div>
                        <div className="flex items-center gap-1.5 mb-2.5">
                          <span className="w-2 h-2 rounded-full bg-violet-600"></span>
                          <span className="text-xs font-bold text-slate-800 uppercase">الاهتمامات المستهدفة (Interests)</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {campaignPlan.targeting.detailedTargeting.interests.map((int, i) => (
                            <span key={i} className="px-3 py-1.5 bg-violet-50 hover:bg-violet-100 border border-violet-100 hover:border-violet-200 text-violet-700 rounded-xl text-xs font-bold transition-all flex items-center gap-1">
                              <Sparkles className="w-3 h-3 text-violet-400" />
                              {int}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Behaviors */}
                      <div>
                        <div className="flex items-center gap-1.5 mb-2.5">
                          <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
                          <span className="text-xs font-bold text-slate-800 uppercase">السلوكيات والشرائح الرقمية (Behaviors)</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {campaignPlan.targeting.detailedTargeting.behaviors.map((beh, i) => (
                            <span key={i} className="px-3 py-1.5 bg-emerald-50 text-emerald-800 border border-emerald-100 rounded-xl text-xs font-bold flex items-center gap-1">
                              <TrendingUp className="w-3 h-3 text-emerald-400" />
                              {beh}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Exclusions */}
                      {campaignPlan.targeting.detailedTargeting.exclusions.length > 0 && (
                        <div>
                          <div className="flex items-center gap-1.5 mb-2.5">
                            <span className="w-2 h-2 rounded-full bg-red-500"></span>
                            <span className="text-xs font-bold text-slate-800 uppercase">الاستثناءات لتقليل الهدر (Exclusions)</span>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {campaignPlan.targeting.detailedTargeting.exclusions.map((ex, i) => (
                              <span key={i} className="px-3 py-1.5 bg-red-50 text-red-700 border border-red-100 rounded-xl text-xs font-bold">
                                🚫 {ex}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Lookalike Sugesstions */}
                      <div className="bg-slate-50 border border-slate-100 p-4 rounded-2xl">
                        <h5 className="text-xs font-bold text-slate-900 mb-2 flex items-center gap-1">
                          <HelpCircle className="w-3.5 h-3.5 text-slate-500" />
                          الجماهير المشابهة المقترحة لمرحلة التوسيع (Lookalike Audiences LAL)
                        </h5>
                        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {campaignPlan.targeting.lookalikeSuggestions.map((lal, i) => (
                            <li key={i} className="text-xs text-slate-600 flex items-start gap-1.5">
                              <span className="text-violet-600 font-bold shrink-0">•</span>
                              <span>{lal}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                    </div>

                  </motion.div>
                )}

                {/* TAB 2: CAPTIONS & MOCKUP */}
                {activeTab === "captions" && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="grid grid-cols-1 lg:grid-cols-5 gap-6"
                    id="content-tab-captions"
                  >
                    
                    {/* Captions Options Selector */}
                    <div className="lg:col-span-2 space-y-4">
                      <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm">
                        <h4 className="font-bold text-slate-900 mb-1 flex items-center gap-2">
                          <Send className="w-4.5 h-4.5 text-slate-500" />
                          خيارات النصوص الإعلانية (Ad Copies)
                        </h4>
                        <p className="text-[11px] text-slate-400 mb-4">جرب هذه الخيارات المختلفة في مرحلة الاختبار لتحديد الأقوى تحويلاً</p>

                        <div className="space-y-2.5">
                          {campaignPlan.captions.map((cap, idx) => {
                            const isSelected = selectedCaptionIndex === idx;
                            return (
                              <button
                                key={idx}
                                onClick={() => setSelectedCaptionIndex(idx)}
                                className={`w-full p-3.5 rounded-xl border text-right transition-all flex items-start justify-between gap-2.5 ${isSelected ? "bg-violet-50 border-violet-300 ring-1 ring-violet-500/10" : "bg-slate-50 border-slate-100 hover:bg-slate-100 hover:border-slate-200"}`}
                                id={`btn-caption-option-${idx}`}
                              >
                                <div>
                                  <div className="font-bold text-slate-900 text-xs sm:text-sm">الخيار {idx + 1}: {cap.type}</div>
                                  <p className="text-[11px] text-slate-500 mt-1 line-clamp-1 italic">«{cap.hook}»</p>
                                </div>
                                {isSelected ? (
                                  <span className="text-[10px] font-bold bg-violet-600 text-white px-2 py-0.5 rounded-full shrink-0">نشط</span>
                                ) : (
                                  <span className="text-[10px] font-medium text-slate-400 bg-white border px-2 py-0.5 rounded-full shrink-0">اختر</span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Custom brand name simulator card */}
                      <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4">
                        <h4 className="font-bold text-slate-900 text-xs sm:text-sm">تخصيص محاكاة الإعلان</h4>
                        <div>
                          <label className="block text-[11px] font-medium text-slate-500 mb-1">اسم صفحتك التجارية في المحاكاة</label>
                          <input
                            type="text"
                            value={simulatedProfileName}
                            onChange={(e) => setSimulatedProfileName(e.target.value)}
                            placeholder="اسم علامتك التجارية"
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white text-xs text-slate-800 outline-none"
                            id="input-sim-profile-name"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-slate-500 mb-1">تغيير الصورة الإعلانية (مُولد عشوائياً)</label>
                          <div className="flex gap-1.5">
                            <button
                              onClick={() => setSimulatedImageSeed(Math.random().toString())}
                              className="w-full py-1.5 text-center text-xs font-semibold bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-700 transition-colors border"
                              id="btn-random-ad-image"
                            >
                              توليد صورة إعلانية بديلة 🖼️
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Live Mobile/Feed Feed Simulator */}
                    <div className="lg:col-span-3 space-y-4">
                      
                      {/* Interactive Actions Header */}
                      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                          <Eye className="w-4 h-4 text-slate-500" />
                          معاينة المنشور الإعلاني على الهواتف المحمولة
                        </span>

                        <button
                          onClick={() => {
                            const activeCap = campaignPlan.captions[selectedCaptionIndex];
                            const fullText = `${activeCap.hook}\n\n${activeCap.body}\n\n${activeCap.cta}`;
                            handleCopyToClipboard(fullText, "caption-full");
                          }}
                          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-all border border-slate-200"
                          id="btn-copy-full-caption"
                        >
                          {copiedStates["caption-full"] ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copiedStates["caption-full"] ? "تم النسخ!" : "نسخ النص الإعلاني بالكامل"}</span>
                        </button>
                      </div>

                      {/* Simulated Feed Post */}
                      <div className="bg-white border border-slate-200/90 rounded-2xl shadow-sm overflow-hidden max-w-md mx-auto" id="feed-post-simulator">
                        
                        {/* Post Header */}
                        <div className="p-3.5 flex items-center justify-between">
                          <div className="flex items-center gap-2.5">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-violet-600 to-indigo-600 text-white flex items-center justify-center font-extrabold text-sm shadow-inner uppercase">
                              {simulatedProfileName.substring(0, 2)}
                            </div>
                            <div>
                              <div className="font-bold text-slate-900 text-xs sm:text-sm">{simulatedProfileName}</div>
                              <div className="text-[10px] text-slate-400 mt-0.5 flex items-center gap-1">
                                <span>ممقوّل</span>
                                <span>•</span>
                                <span>إعلان ممول 🌐</span>
                              </div>
                            </div>
                          </div>
                          
                          <button className="text-slate-400 hover:text-slate-600 font-bold p-1">•••</button>
                        </div>

                        {/* Caption Text Box with read-more simulator */}
                        <div className="px-3.5 pb-3.5 space-y-2 text-right">
                          <p className="text-xs sm:text-sm text-violet-700 font-bold leading-relaxed">{campaignPlan.captions[selectedCaptionIndex].hook}</p>
                          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line">{campaignPlan.captions[selectedCaptionIndex].body}</p>
                          <p className="text-xs sm:text-sm text-slate-900 font-bold border-t border-slate-100 pt-2 flex items-center justify-between text-violet-700">
                            <span>{campaignPlan.captions[selectedCaptionIndex].cta}</span>
                            <span className="text-[10px] text-slate-400 font-medium font-mono">CTA (الدعوة للتفاعل)</span>
                          </p>
                        </div>

                        {/* Mock Image using Next.js compatible hostname config */}
                        <div className="relative aspect-square bg-slate-100 w-full overflow-hidden border-y border-slate-100">
                          <img
                            src={`https://picsum.photos/seed/${simulatedImageSeed}/600/600`}
                            alt="Ad Creative Placeholder"
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        </div>

                        {/* Interactive Actions footer (Meta Style) */}
                        <div className="bg-slate-50 px-3.5 py-3 flex items-center justify-between border-b border-slate-100">
                          <div className="min-w-0 flex-1">
                            <div className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold truncate">
                              {simulatedProfileName}
                            </div>
                            <div className="font-bold text-slate-800 text-xs sm:text-sm truncate mt-0.5">
                              {campaignPlan.captions[selectedCaptionIndex].cta}
                            </div>
                          </div>
                          <button className="bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs px-4 py-2 rounded-lg transition-colors border shadow-inner shrink-0">
                            إرسال رسالة
                          </button>
                        </div>

                        {/* Feed stats simulation */}
                        <div className="p-3.5 text-xs text-slate-500 flex items-center justify-between">
                          <div className="flex items-center gap-1 text-slate-700 font-medium">
                            <span className="flex items-center justify-center w-5 h-5 bg-blue-500 text-white rounded-full text-[10px] font-bold">👍</span>
                            <span>أكثر من 342 تفاعل وتعليق</span>
                          </div>
                          <div>
                            <span>15 مشاركة</span>
                          </div>
                        </div>

                      </div>

                    </div>

                  </motion.div>
                )}

                {/* TAB 3: COMMENTS & MESSENGER REPLIES */}
                {activeTab === "replies" && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="grid grid-cols-1 lg:grid-cols-2 gap-8"
                    id="content-tab-replies"
                  >
                    
                    {/* SECTION 1: PUBLIC COMMENTS */}
                    <div className="space-y-4">
                      <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4">
                        <div className="border-b border-slate-100 pb-3">
                          <h4 className="font-bold text-slate-900 flex items-center gap-2">
                            <ThumbsUp className="w-4.5 h-4.5 text-violet-600" />
                            الرد على التعليقات العامة (Comments Mode)
                          </h4>
                          <p className="text-[11px] text-slate-400 mt-0.5">كيف ترد على تعليقات المنشور الإعلاني لدفعهم للشراء بالخاص</p>
                        </div>

                        {/* Comments Scenarios list */}
                        <div className="space-y-2">
                          {campaignPlan.replies.commentReplies.map((comm, idx) => {
                            const isCurrent = activeCommentIndex === idx;
                            return (
                              <button
                                key={idx}
                                onClick={() => setActiveCommentIndex(idx)}
                                className={`w-full p-3.5 rounded-xl border text-right transition-all flex items-center justify-between ${isCurrent ? "bg-slate-900 text-white border-transparent" : "bg-slate-50 border-slate-100 hover:bg-slate-100"}`}
                                id={`btn-comment-scenario-${idx}`}
                              >
                                <span className="font-bold text-xs sm:text-sm">{comm.commentScenario}</span>
                                <span className={`text-[10px] px-2 py-0.5 rounded ${isCurrent ? "bg-violet-600 text-white font-bold" : "bg-white text-slate-500 border"}`}>عرض</span>
                              </button>
                            );
                          })}
                        </div>

                        {/* Simulated Facebook Comment Stream Preview */}
                        <div className="bg-slate-50 border border-slate-150 rounded-xl p-4 mt-4 space-y-4">
                          <div className="flex items-start gap-2.5">
                            <div className="w-8 h-8 rounded-full bg-slate-300 text-slate-600 font-bold flex items-center justify-center text-xs shadow-inner">
                              U
                            </div>
                            <div className="bg-white p-3 rounded-2xl border text-xs max-w-[85%]">
                              <span className="font-bold text-slate-950 block mb-1">عميل مهتم (User)</span>
                              <p className="text-slate-800 leading-relaxed font-semibold">
                                {campaignPlan.replies.commentReplies[activeCommentIndex].commentScenario}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-start gap-2.5 flex-row-reverse">
                            <div className="w-8 h-8 rounded-full bg-violet-600 text-white font-bold flex items-center justify-center text-xs shadow-inner uppercase">
                              {simulatedProfileName.substring(0, 2)}
                            </div>
                            <div className="bg-violet-50/80 p-3 rounded-2xl border border-violet-100 text-xs max-w-[85%] text-right relative">
                              <span className="font-bold text-violet-900 block mb-1">{simulatedProfileName} <span className="text-[9px] bg-violet-200 text-violet-800 px-1 rounded font-normal">الرد الآلي/البشري</span></span>
                              <p className="text-slate-800 leading-relaxed">
                                {campaignPlan.replies.commentReplies[activeCommentIndex].replyText}
                              </p>

                              <button
                                onClick={() => handleCopyToClipboard(campaignPlan.replies.commentReplies[activeCommentIndex].replyText, `comment-reply-${activeCommentIndex}`)}
                                className="absolute bottom-2 left-2 p-1.5 bg-white text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg shadow-sm border transition-all"
                                title="نسخ الرد"
                                id={`btn-copy-comment-${activeCommentIndex}`}
                              >
                                {copiedStates[`comment-reply-${activeCommentIndex}`] ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                              </button>
                            </div>
                          </div>
                        </div>

                      </div>
                    </div>

                    {/* SECTION 2: MESSENGER / PRIVATE DM */}
                    <div className="space-y-4">
                      <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4">
                        <div className="border-b border-slate-100 pb-3">
                          <h4 className="font-bold text-slate-900 flex items-center gap-2">
                            <MessageSquare className="w-4.5 h-4.5 text-emerald-600" />
                            سيناريوهات المحادثات على الخاص (Messenger / DM)
                          </h4>
                          <p className="text-[11px] text-slate-400 mt-0.5">كيفية التفاوض في الشات لإقناع العميل وتأكيد الطلب</p>
                        </div>

                        {/* Messenger Scenarios list */}
                        <div className="space-y-2">
                          {campaignPlan.replies.messengerReplies.map((mess, idx) => {
                            const isCurrent = activeMessengerIndex === idx;
                            return (
                              <button
                                key={idx}
                                onClick={() => setActiveMessengerIndex(idx)}
                                className={`w-full p-3.5 rounded-xl border text-right transition-all flex items-center justify-between ${isCurrent ? "bg-slate-900 text-white border-transparent" : "bg-slate-50 border-slate-100 hover:bg-slate-100"}`}
                                id={`btn-messenger-scenario-${idx}`}
                              >
                                <span className="font-bold text-xs sm:text-sm truncate pl-3">{mess.userScenario}</span>
                                <span className={`text-[10px] px-2 py-0.5 rounded ${isCurrent ? "bg-emerald-600 text-white font-bold" : "bg-white text-slate-500 border"}`}>محاكاة</span>
                              </button>
                            );
                          })}
                        </div>

                        {/* Simulated Messenger Conversation Window */}
                        <div className="border border-slate-200 rounded-xl overflow-hidden shadow-inner">
                          
                          {/* Messenger Header */}
                          <div className="bg-slate-950 text-white px-4 py-3 flex items-center gap-2.5">
                            <div className="w-3 h-3 bg-emerald-500 rounded-full animate-pulse"></div>
                            <div>
                              <div className="font-bold text-xs sm:text-sm">{simulatedProfileName} Chat</div>
                              <div className="text-[9px] text-slate-400">متصل الآن لإتمام عملية البيع</div>
                            </div>
                          </div>

                          {/* Chat body */}
                          <div className="bg-slate-100 p-4 space-y-4 min-h-[180px]">
                            {/* User DM bubble */}
                            <div className="flex items-start gap-2.5">
                              <div className="w-7 h-7 rounded-full bg-slate-400 text-white text-xs font-bold flex items-center justify-center shrink-0 shadow-inner">
                                C
                              </div>
                              <div className="bg-white p-3 rounded-2xl rounded-tr-none text-xs text-slate-800 shadow-sm max-w-[80%] font-semibold leading-relaxed">
                                {campaignPlan.replies.messengerReplies[activeMessengerIndex].userScenario}
                              </div>
                            </div>

                            {/* Agent DM response bubble */}
                            <div className="flex items-start gap-2.5 flex-row-reverse">
                              <div className="w-7 h-7 rounded-full bg-violet-600 text-white text-[10px] font-bold flex items-center justify-center shrink-0 shadow-inner uppercase">
                                {simulatedProfileName.substring(0, 2)}
                              </div>
                              <div className="bg-violet-600 text-white p-3 rounded-2xl rounded-tl-none text-xs shadow-sm max-w-[80%] text-right relative">
                                <p className="leading-relaxed">
                                  {campaignPlan.replies.messengerReplies[activeMessengerIndex].replyText}
                                </p>

                                <button
                                  onClick={() => handleCopyToClipboard(campaignPlan.replies.messengerReplies[activeMessengerIndex].replyText, `msg-reply-${activeMessengerIndex}`)}
                                  className="absolute bottom-2 left-2 p-1.5 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-all"
                                  title="نسخ الرد الخاص"
                                  id={`btn-copy-messenger-${activeMessengerIndex}`}
                                >
                                  {copiedStates[`msg-reply-${activeMessengerIndex}`] ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                                </button>
                              </div>
                            </div>
                          </div>

                        </div>

                      </div>
                    </div>

                  </motion.div>
                )}

                {/* TAB 4: SALES CLOSING & OBJECTIONS */}
                {activeTab === "sales" && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-8"
                    id="content-tab-sales"
                  >
                    
                    {/* Closing steps workflow */}
                    <div className="bg-white border border-slate-200/80 rounded-2xl p-5 md:p-6 shadow-sm">
                      <div className="border-b border-slate-100 pb-4 mb-5">
                        <h4 className="font-bold text-slate-900 flex items-center gap-2">
                          <Award className="w-5 h-5 text-violet-600" />
                          دليل إتمام وإغلاق المبيعات (Sales Closing Flow)
                        </h4>
                        <p className="text-xs text-slate-500 mt-0.5">استراتيجية التفاوض خطوة بخطوة مع الزبون لتحويل المحادثة إلى طلب ناجح</p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {campaignPlan.salesClosing.steps.map((step, idx) => (
                          <div key={idx} className="border border-slate-200 rounded-2xl p-4 bg-slate-50 relative overflow-hidden group hover:border-violet-300 hover:bg-white transition-all">
                            <div className="absolute top-0 left-0 w-12 h-12 bg-violet-600/5 rounded-br-2xl text-violet-600 flex items-center justify-center font-extrabold text-base">
                              {idx + 1}
                            </div>
                            <div className="pt-6">
                              <h5 className="font-bold text-slate-900 text-sm md:text-base mb-2">{step.title}</h5>
                              <p className="text-xs text-slate-600 leading-relaxed">{step.description}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Objection Rebuttals Cards */}
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 px-1">
                        <span className="p-1 bg-red-50 text-red-500 rounded-lg">
                          <AlertCircle className="w-5 h-5" />
                        </span>
                        <div>
                          <h4 className="font-bold text-slate-950 text-sm md:text-base">تفنيد أقوى اعتراضات العملاء (Objection Handling Cards)</h4>
                          <p className="text-[11px] text-slate-400">انقر على البطاقة أدناه لتكتشف الرد النفسي المقنع والذكي لتجاوز اعتراض العميل وإقناعه بالطلب فوراً</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {campaignPlan.salesClosing.objectionHandling.map((item, idx) => {
                          const isFlipped = flippedObjectionIndex === idx;
                          return (
                            <div
                              key={idx}
                              onClick={() => setFlippedObjectionIndex(isFlipped ? null : idx)}
                              className={`p-5 rounded-2xl border cursor-pointer transition-all ${isFlipped ? "bg-emerald-950 text-white border-transparent shadow-md" : "bg-white border-slate-200 hover:border-slate-300 shadow-sm"}`}
                              id={`btn-objection-card-${idx}`}
                            >
                              <div className="flex items-center justify-between mb-3 border-b pb-2 border-slate-100/10">
                                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${isFlipped ? "bg-emerald-600 text-white" : "bg-red-50 text-red-600"}`}>
                                  {isFlipped ? "الحل الإقناعي" : "اعتراض متوقع للعميل"}
                                </span>
                                <span className="text-[10px] text-slate-400">انقر {isFlipped ? "لرؤية الاعتراض" : "لرؤية الرد المكتوب"} 🔄</span>
                              </div>

                              <AnimatePresence mode="wait">
                                {!isFlipped ? (
                                  <motion.div
                                    key="front"
                                    initial={{ opacity: 0, y: 5 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -5 }}
                                    className="space-y-2"
                                  >
                                    <h5 className="font-bold text-slate-900 text-sm md:text-base">العميل يشتكي قائلاً:</h5>
                                    <p className="text-xs sm:text-sm text-slate-600 italic leading-relaxed font-semibold">«{item.objection}»</p>
                                  </motion.div>
                                ) : (
                                  <motion.div
                                    key="back"
                                    initial={{ opacity: 0, y: 5 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -5 }}
                                    className="space-y-2"
                                  >
                                    <h5 className="font-bold text-emerald-300 text-xs sm:text-sm flex items-center gap-1">
                                      <Check className="w-4 h-4" />
                                      الرد المبيعي المقنع والمؤكد:
                                    </h5>
                                    <p className="text-xs sm:text-sm text-slate-100 leading-relaxed">{item.response}</p>
                                    <div className="pt-2 flex justify-end">
                                      <button
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleCopyToClipboard(item.response, `objection-${idx}`);
                                        }}
                                        className="px-2.5 py-1 bg-white/10 hover:bg-white/20 rounded text-[10px] font-bold text-white transition-all border border-white/10"
                                        id={`btn-copy-objection-${idx}`}
                                      >
                                        {copiedStates[`objection-${idx}`] ? "تم النسخ!" : "نسخ الرد الإقناعي 📋"}
                                      </button>
                                    </div>
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                  </motion.div>
                )}

                {/* TAB 5: STRUCTURE & BUDGETS */}
                {activeTab === "budget" && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="grid grid-cols-1 md:grid-cols-3 gap-6"
                    id="content-tab-budget"
                  >
                    
                    {/* Platform Objective and Event settings */}
                    <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4">
                      <div className="border-b border-slate-100 pb-3">
                        <h4 className="font-bold text-slate-900 flex items-center gap-2">
                          <Laptop className="w-4.5 h-4.5 text-slate-500" />
                          إعدادات الميديا باينغ الفنية
                        </h4>
                        <p className="text-[11px] text-slate-400 mt-0.5">إعدادات الحملة داخل مدير الإعلانات بدقة</p>
                      </div>

                      <div className="space-y-4">
                        <div className="p-3 bg-slate-50 rounded-xl">
                          <div className="text-[10px] text-slate-400 font-semibold uppercase">هدف الحملة المفضل (Objective)</div>
                          <div className="text-sm font-bold text-slate-800 mt-0.5">{campaignPlan.campaignSetup.campaignObjective}</div>
                        </div>

                        <div className="p-3 bg-slate-50 rounded-xl">
                          <div className="text-[10px] text-slate-400 font-semibold uppercase">حدث التحسين المستهدف (Optimization)</div>
                          <div className="text-sm font-bold text-slate-800 mt-0.5">{campaignPlan.campaignSetup.optimizationGoal}</div>
                        </div>

                        <div className="p-3 bg-slate-50 rounded-xl">
                          <div className="text-[10px] text-slate-400 font-semibold uppercase">أفضل المواضع الإعلانية (Placements)</div>
                          <div className="flex flex-wrap gap-1 mt-1.5">
                            {campaignPlan.campaignSetup.placements.map((plc, i) => (
                              <span key={i} className="text-[11px] font-bold bg-slate-200 text-slate-800 px-2 py-0.5 rounded">
                                {plc}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Budget structure breakdown */}
                    <div className="md:col-span-2 bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-5">
                      <div className="border-b border-slate-100 pb-3">
                        <h4 className="font-bold text-slate-900 flex items-center gap-2">
                          <Calculator className="w-4.5 h-4.5 text-slate-500" />
                          توزيع الميزانيات التقديرية ومراحل الحملة
                        </h4>
                        <p className="text-[11px] text-slate-400 mt-0.5">توزيع ميزانية: {budget} {budgetCurrency} المحددة</p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="p-4 border border-violet-100 bg-violet-50/40 rounded-xl space-y-2">
                          <div className="text-xs font-bold text-violet-800 flex items-center gap-1">
                            <TrendingUp className="w-4 h-4" />
                            <span>مرحلة الاختبار المبدئي (Testing Phase)</span>
                          </div>
                          <p className="text-xs text-slate-700 leading-relaxed font-medium">
                            {campaignPlan.campaignSetup.budgetAllocation.testingPhase}
                          </p>
                        </div>

                        <div className="p-4 border border-emerald-100 bg-emerald-50/40 rounded-xl space-y-2">
                          <div className="text-xs font-bold text-emerald-800 flex items-center gap-1">
                            <TrendingUp className="w-4 h-4" />
                            <span>طريقة زيادة الميزانية (Scaling Phase)</span>
                          </div>
                          <p className="text-xs text-slate-700 leading-relaxed font-medium">
                            {campaignPlan.campaignSetup.budgetAllocation.scalingPhase}
                          </p>
                        </div>
                      </div>

                      <div className="p-4 bg-slate-50 border rounded-xl flex items-center justify-between flex-wrap gap-3">
                        <div>
                          <div className="text-xs font-bold text-slate-900">مؤشر تكلفة التحويل المتوقع (Estimated CPA)</div>
                          <div className="text-[11px] text-slate-500">متوسط السعر التقريبي لاكتساب عميل واحد أو طلب مكتمل</div>
                        </div>
                        <div className="text-base font-bold bg-violet-100 text-violet-700 px-3 py-1.5 rounded-lg border border-violet-200">
                          {campaignPlan.campaignSetup.budgetAllocation.estimatedCPA}
                        </div>
                      </div>

                      {/* KPIs to Watch Checklist */}
                      <div className="space-y-3 pt-2">
                        <h5 className="text-xs font-bold text-slate-900 uppercase tracking-wider">مؤشرات الأداء الهامة لمراقبة الحملة (KPIs to Watch)</h5>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                          <div className="p-3 bg-slate-50/60 border rounded-xl">
                            <div className="font-bold text-slate-800">1. نسبة النقر على الإعلان (CTR)</div>
                            <p className="text-[10px] text-slate-500 mt-0.5">يجب أن تكون &gt; 1.5%، إذا كانت أقل فيجب مراجعة الخطاف الأول أو التصميم.</p>
                          </div>
                          <div className="p-3 bg-slate-50/60 border rounded-xl">
                            <div className="font-bold text-slate-800">2. تكلفة النقرة (CPC)</div>
                            <p className="text-[10px] text-slate-500 mt-0.5">إذا كانت مرتفعة، فإن استهداف الجمهور يحتاج لتوسيع أو تعديل.</p>
                          </div>
                          <div className="p-3 bg-slate-50/60 border rounded-xl">
                            <div className="font-bold text-slate-800">3. تكلفة اكتساب العميل (CPA)</div>
                            <p className="text-[10px] text-slate-500 mt-0.5">المؤشر الأهم لمعرفة الربحية وتأثير فريق مبيعات الخاص في الإقناع.</p>
                          </div>
                          <div className="p-3 bg-slate-50/60 border rounded-xl">
                            <div className="font-bold text-slate-800">4. معدل العائد على الإعلان (ROAS)</div>
                            <p className="text-[10px] text-slate-500 mt-0.5">إجمالي الدخل مقسوماً على التكلفة. نطمح لتحقيق ROAS تفوق 3x للنجاح.</p>
                          </div>
                        </div>
                      </div>

                    </div>

                  </motion.div>
                )}

              </div>

            </motion.div>
          )}
        </AnimatePresence>

      </main>

      {/* SAVE CAMPAIGN PLAN MODAL */}
      <AnimatePresence>
        {showSaveModal && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white border rounded-2xl p-6 shadow-2xl max-w-md w-full text-right space-y-4"
              id="save-campaign-modal"
            >
              <h3 className="text-lg font-bold text-slate-900">حفظ خطة الحملة الحالية</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                سيتم حفظ خطة الميديا باينغ والاستهداف وكافة كابشنز الإعلانات والردود السريعة في متصفحك بشكل آمن لتتمكن من تصفحها والعودة لها في أي وقت.
              </p>
              
              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1.5">اسم مرجعي للخطة المحفوظة</label>
                <input
                  type="text"
                  value={planToSaveName}
                  onChange={(e) => setPlanToSaveName(e.target.value)}
                  placeholder={`مثال: حملة ${product.split("(")[0].trim().substring(0, 15)}...`}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white text-sm outline-none text-slate-800"
                  id="input-save-name"
                />
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  onClick={handleSavePlan}
                  className="flex-1 px-4 py-2.5 bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs rounded-xl shadow-md transition-colors"
                  id="btn-confirm-save"
                >
                  حفظ الخطة
                </button>
                <button
                  onClick={() => {
                    setShowSaveModal(false);
                    setPlanToSaveName("");
                  }}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl border transition-colors"
                  id="btn-cancel-save"
                >
                  إلغاء
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
