
import React, { useState, useRef, useEffect } from 'react';
import { 
  Loader2, AlertCircle, Microscope, Zap, Activity, Atom, Pill, 
  ShieldCheck, Info, Search, ChevronDown, BrainCircuit, 
  Stethoscope, FlaskConical, FileDown, CheckCircle2, 
  Sparkles, RefreshCw, Layers, ClipboardCheck, Globe, TrendingUp, ShieldAlert, AlertTriangle, BookOpen, ExternalLink, Leaf, Camera
} from 'lucide-react';
import Cropper from 'react-easy-crop';
import { identifyPlant } from '../services/geminiService';
import { PlantIdentificationResult, HistoryItem } from '../types';

const IdentifyPage: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [result, setResult] = useState<PlantIdentificationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'clinical' | 'research' | 'molecular' | 'safety' | 'conservation'>('clinical');
  const [isClinicalAccordionOpen, setIsClinicalAccordionOpen] = useState(true);
  const [loadingStep, setLoadingStep] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [showCropper, setShowCropper] = useState(false);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<any>(null);

  const [showCamera, setShowCamera] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      streamRef.current = stream;
      setShowCamera(true);
    } catch (err) {
      setError('امکان دسترسی به دوربین وجود ندارد.');
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setShowCamera(false);
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg');
      setOriginalImage(dataUrl);
      setShowCropper(true);
      stopCamera();
    }
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const loadingSteps = [
    "در حال تشخیص ماهیت تصویر (گیاه / ضایعه پوستی)...",
    "تحلیل علائم بیومتری و مورفولوژیک...",
    "استخراج فرآیندهای فیزیولوژیک درگیر...",
    "جستجوی متابولیت‌های تطبیقی در پایگاه داده...",
    "نهایی‌سازی گزارش بالینی هوشمند..."
  ];

  useEffect(() => {
    let interval: any;
    if (loading) {
      setLoadingStep(0);
      interval = setInterval(() => {
        setLoadingStep(prev => (prev < loadingSteps.length - 1 ? prev + 1 : prev));
      }, 2500);
    }
    return () => clearInterval(interval);
  }, [loading]);

  const handleFile = (file: File) => {
    if (file) {
      const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
      if (!validTypes.includes(file.type)) {
        setError('لطفاً فقط فایل‌های تصویری (JPEG, PNG, GIF, WEBP) را آپلود کنید.');
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setOriginalImage(reader.result as string);
        setShowCropper(true);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleConfirmCrop = async () => {
    if (!originalImage || !croppedAreaPixels) return;
    const canvas = document.createElement('canvas');
    const imageElement = new Image();
    imageElement.src = originalImage;
    await new Promise(r => imageElement.onload = r);
    const ctx = canvas.getContext('2d');
    canvas.width = croppedAreaPixels.width;
    canvas.height = croppedAreaPixels.height;
    ctx?.drawImage(imageElement, croppedAreaPixels.x, croppedAreaPixels.y, croppedAreaPixels.width, croppedAreaPixels.height, 0, 0, croppedAreaPixels.width, croppedAreaPixels.height);
    setImage(canvas.toDataURL('image/jpeg'));
    setShowCropper(false);
    setError(null);
  };

  const saveToHistory = (data: PlantIdentificationResult, img: string) => {
    try {
      const newItem: HistoryItem = {
        id: Date.now().toString(),
        imageUrl: img,
        result: data,
        timestamp: Date.now()
      };
      const saved = localStorage.getItem('plant_history');
      const history = saved ? JSON.parse(saved) : [];
      // Keep only last 20 items to save space
      const newHistory = [newItem, ...history].slice(0, 20);
      localStorage.setItem('plant_history', JSON.stringify(newHistory));
    } catch (e) {
      console.error("Error saving to history", e);
    }
  };

  const processIdentification = async () => {
    if (!image) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const data = await identifyPlant(image.split(',')[1]);
      setResult(data);
      saveToHistory(data, image);
    } catch (err: any) {
      setError(err.message || 'خطا در تحلیل. لطفاً دوباره تلاش کنید.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-12 animate-fade">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-200 pb-10 no-print">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-slate-100 text-slate-700 text-[10px] font-bold rounded-full border border-slate-200 uppercase tracking-tighter">
            <Microscope className="w-3 h-3" />
            هسته هوشمند درماتولوژی و گیاه‌شناسی
          </div>
          <h2 className="text-2xl font-black text-slate-900">آنالیز و تشخیص تخصصی</h2>
          <p className="text-sm text-slate-500 font-medium">پلتفرم مبتنی بر AI برای تفکیک ضایعات پوستی و گونه‌های گیاهی.</p>
        </div>
        {result && (
          <button onClick={() => window.print()} className="flex items-center gap-2 px-6 py-3 bg-slate-800 text-white text-sm font-bold rounded-full shadow-sm hover:bg-slate-900 transition-all">
            <FileDown className="w-4 h-4" />
            خروجی گزارش آزمایشگاهی
          </button>
        )}
      </div>

      {error && (
        <div className="p-6 bg-red-50 border border-red-100 rounded-lg flex flex-col gap-3 text-red-800 no-print">
          <div className="flex items-center gap-4">
            <AlertCircle className="w-6 h-6 shrink-0" />
            <p className="font-bold text-sm">{error}</p>
          </div>
          <button onClick={processIdentification} className="flex items-center gap-2 text-xs font-black text-red-900 hover:underline">
            <RefreshCw className="w-3 h-3" /> تلاش مجدد
          </button>
        </div>
      )}

      {!originalImage ? (
        showCamera ? (
          <div className="institutional-card overflow-hidden">
            <div className="relative h-[500px] bg-slate-900 flex items-center justify-center">
              <video ref={videoRef} autoPlay playsInline className="max-w-full max-h-full" />
            </div>
            <div className="p-6 flex justify-end gap-4 bg-white border-t">
              <button onClick={stopCamera} className="px-6 py-2 text-slate-500 font-bold">لغو</button>
              <button onClick={capturePhoto} className="px-10 py-3 bg-slate-950 text-white font-bold rounded flex items-center gap-2">
                <Camera className="w-5 h-5" /> عکس گرفتن
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div 
              onDrop={(e) => { e.preventDefault(); setDragActive(false); handleFile(e.dataTransfer.files[0]); }}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-12 flex flex-col items-center gap-6 cursor-pointer transition-all h-[300px] justify-center ${dragActive ? 'bg-blue-50 border-blue-400' : 'bg-white border-slate-200 hover:border-slate-400'}`}
            >
              <Search className="w-12 h-12 text-slate-300" />
              <div className="text-center">
                <p className="text-lg font-black text-slate-900">آپلود تصویر جهت تحلیل</p>
                <p className="text-sm text-slate-500 mt-2">تصویر گیاه یا ضایعه پوستی را اینجا رها کنید.</p>
              </div>
              <input type="file" ref={fileInputRef} onChange={(e) => handleFile(e.target.files?.[0]!)} className="hidden" />
            </div>
            
            <div 
              onClick={startCamera}
              className="border-2 border-slate-200 rounded-xl p-12 flex flex-col items-center gap-6 cursor-pointer transition-all h-[300px] justify-center bg-white hover:border-sky-400 hover:bg-sky-50"
            >
              <Camera className="w-12 h-12 text-sky-400" />
              <div className="text-center">
                <p className="text-lg font-black text-slate-900">استفاده از دوربین</p>
                <p className="text-sm text-slate-500 mt-2">برای تشخیص زنده از دوربین دستگاه استفاده کنید.</p>
              </div>
            </div>
          </div>
        )
      ) : showCropper ? (
        <div className="institutional-card overflow-hidden">
          <div className="relative h-[500px] bg-slate-900">
            <Cropper image={originalImage} crop={crop} zoom={zoom} aspect={4/3} onCropChange={setCrop} onZoomChange={setZoom} onCropComplete={(_, px) => setCroppedAreaPixels(px)} />
          </div>
          <div className="p-6 flex justify-end gap-4 bg-white border-t">
            <button onClick={() => setOriginalImage(null)} className="px-6 py-2 text-slate-500 font-bold">لغو</button>
            <button onClick={handleConfirmCrop} className="px-10 py-3 bg-slate-950 text-white font-bold rounded">تایید و تحلیل</button>
          </div>
        </div>
      ) : (
        <div className="space-y-12">
          {!result && (
            <div className="institutional-card overflow-hidden relative">
              <img src={image!} className="w-full h-[450px] object-cover" />
              {loading && (
                <div className="absolute inset-0 bg-white/90 backdrop-blur-sm flex items-center justify-center p-8 text-center">
                  <div className="space-y-6">
                    <Loader2 className="w-16 h-16 text-sky-500 animate-spin mx-auto" />
                    <p className="text-xl font-black text-slate-900">{loadingSteps[loadingStep]}</p>
                  </div>
                </div>
              )}
              {!loading && (
                <div className="p-6 flex justify-end bg-white border-t">
                  <button onClick={processIdentification} className="px-8 py-3 bg-orange-500 hover:bg-orange-600 text-white text-sm font-bold rounded-full flex items-center gap-2 shadow-sm transition-all">
                    <Zap className="w-4 h-4" /> شروع پردازش بالینی
                  </button>
                </div>
              )}
            </div>
          )}

          {result && (
            <div className="space-y-8 animate-slide">
              {/* Report Header */}
              <div className="bg-white border border-slate-200 p-8 rounded-xl shadow-sm relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1.5 h-full bg-sky-500 no-print"></div>
                <div className="flex flex-col lg:flex-row gap-8 items-start">
                  <div className="flex-1 space-y-4">
                    <div className="flex items-center gap-4">
                       <span className={`px-3 py-1 text-[10px] font-black rounded-full border ${result.analysisType === 'clinical_diagnosis' ? 'bg-blue-50 text-blue-700 border-blue-100' : 'bg-sky-50 text-sky-700 border-sky-100'}`}>
                         {result.analysisType === 'clinical_diagnosis' ? 'گزارش تحلیل درماتولوژیک' : 'گزارش شناسایی گیاه'}
                       </span>
                       <div className="flex items-center gap-2 px-2 py-0.5 bg-slate-100 rounded-full text-[9px] font-bold text-slate-500">
                          <Sparkles className="w-3 h-3 text-sky-500" /> AI GENERATED INSIGHT
                       </div>
                    </div>
                    <div>
                       <h3 className="text-2xl font-black text-slate-900">{result.persianName}</h3>
                       <p className="text-sm font-mono text-slate-500 mt-1">{result.scientificName}</p>
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed font-medium text-justify">{result.description}</p>
                  </div>
                </div>
              </div>

              {/* Tabs */}
              <div className="flex border-b border-slate-200 gap-10 no-print overflow-x-auto pb-1">
                {[
                  { id: 'clinical', label: 'آنالیز بالینی', icon: <Stethoscope className="w-5 h-5" /> },
                  { id: 'molecular', label: 'پروفایل فیتوشیمیایی', icon: <FlaskConical className="w-5 h-5" /> },
                  { id: 'safety', label: 'ایمنی و تداخلات', icon: <ShieldCheck className="w-5 h-5" /> },
                  { id: 'conservation', label: 'ارزیابی حفاظتی', icon: <Globe className="w-5 h-5" /> },
                ].map(tab => (
                  <button key={tab.id} onClick={() => setActiveTab(tab.id as any)} className={`pb-3 text-xs font-black flex items-center gap-2 transition-all relative shrink-0 ${activeTab === tab.id ? 'text-sky-600' : 'text-slate-400'}`}>
                    {tab.icon} {tab.label}
                    {activeTab === tab.id && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-sky-500 rounded-t-full"></div>}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-8 space-y-8">
                  
                  {activeTab === 'clinical' && (
                    <div className="space-y-8 animate-fade">
                      {/* Clinical Context Accordion */}
                      <div className="institutional-card border-slate-200 overflow-hidden bg-white shadow-sm border-r-4 border-sky-500">
                        <button onClick={() => setIsClinicalAccordionOpen(!isClinicalAccordionOpen)} className="w-full p-6 flex items-center justify-between hover:bg-slate-50 transition-colors">
                          <div className="flex items-center gap-4 text-right">
                             <div className="p-2.5 bg-slate-800 rounded-lg text-white shadow-sm">
                               <BrainCircuit className="w-5 h-5" />
                             </div>
                             <div>
                               <h4 className="text-base font-black text-slate-900">سیاق بالینی و فرآیندهای فیزیولوژیک</h4>
                               <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-widest">Enhanced AI Biomedical Analysis</p>
                             </div>
                          </div>
                          <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform ${isClinicalAccordionOpen ? 'rotate-180' : ''}`} />
                        </button>

                        {isClinicalAccordionOpen && (
                          <div className="px-6 pb-8 space-y-6 animate-slide">
                            <div className="h-px bg-slate-100"></div>
                            
                            {/* Sub-section: Significance of Symptoms */}
                            <div className="space-y-3">
                              <div className="flex items-center gap-2 text-[11px] font-black text-slate-700 uppercase tracking-wider">
                                <ClipboardCheck className="w-4 h-4 text-sky-500" /> اهمیت بالینی علائم شناسایی شده
                              </div>
                              <div className="text-sm text-slate-600 leading-relaxed font-medium text-justify">
                                {result.clinicalIndications.clinicalContext}
                              </div>
                            </div>

                            {/* Sub-section: Physiological Processes */}
                            {result.clinicalIndications.physiologicalProcesses && (
                              <div className="p-5 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                                <div className="flex items-center gap-2 text-[11px] font-black text-slate-700 uppercase tracking-wider">
                                  <Layers className="w-4 h-4 text-sky-500" /> فرآیندهای فیزیولوژیک درگیر (تحلیل سیستمی)
                                </div>
                                <div className="text-sm text-slate-600 leading-relaxed font-medium">
                                  {result.clinicalIndications.physiologicalProcesses}
                                </div>
                              </div>
                            )}

                            <div className="flex items-center gap-2 pt-2 text-[9px] font-bold text-slate-400 italic">
                              <Info className="w-3 h-3" /> این بخش به طور خودکار توسط موتور استنتاج بیومدیکال بر اساس داده‌های مورفولوژیک تصویر تولید شده است.
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Symptoms & Diagnosis */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="institutional-card p-6 bg-white border-slate-200">
                          <h5 className="font-black text-slate-900 mb-4 flex items-center gap-2">
                            <Activity className="w-4 h-4 text-blue-600" /> تشخیص اولیه علائم
                          </h5>
                          <div className="flex flex-wrap gap-2">
                            {result.clinicalIndications.symptoms.map((s, i) => (
                              <span key={i} className="px-3 py-1 bg-slate-50 border border-slate-200 text-xs font-bold rounded-lg">{s}</span>
                            ))}
                          </div>
                        </div>
                        <div className="institutional-card p-5 bg-sky-50/50 border-sky-100">
                          <h5 className="font-black text-sky-900 mb-3 flex items-center gap-2 text-sm">
                            <Pill className="w-4 h-4 text-sky-600" /> تجویزهای تطبیقی پیشنهادی
                          </h5>
                          <div className="space-y-2">
                            {result.recommendedFormulations?.map((f, i) => (
                              <div key={i} className="p-3 bg-white rounded-lg border border-sky-50 shadow-sm">
                                <p className="text-xs font-black text-sky-900">{f.name}</p>
                                <p className="text-[10px] text-slate-500 mt-0.5">{f.dosage}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Scientific Citations */}
                      {result.clinicalIndications?.scientificCitations && result.clinicalIndications.scientificCitations.length > 0 && (
                        <div className="institutional-card p-6 bg-white border-slate-200">
                          <h5 className="font-black text-slate-900 mb-4 flex items-center gap-2">
                            <BookOpen className="w-4 h-4 text-indigo-600" /> منابع و ارجاعات علمی
                          </h5>
                          <div className="space-y-3">
                            {result.clinicalIndications.scientificCitations.map((citation, i) => (
                              <div key={i} className="p-4 bg-slate-50 rounded-lg border border-slate-100 flex flex-col gap-2">
                                <p className="text-sm font-bold text-slate-800">{citation.title}</p>
                                <div className="flex items-center justify-between text-xs text-slate-500">
                                  <span className="font-medium">{citation.source}</span>
                                  {citation.url && (
                                    <a href={citation.url} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:text-indigo-800 hover:underline flex items-center gap-1 font-bold">
                                      مشاهده منبع <ExternalLink className="w-3 h-3" />
                                    </a>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {activeTab === 'molecular' && (
                    <div className="space-y-8 animate-fade">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="institutional-card p-8 border-purple-100 bg-purple-50/5">
                          <h5 className="font-black text-purple-900 mb-6 flex items-center gap-2">
                            <Atom className="w-5 h-5 text-purple-600" /> آلکالوئیدهای موثر
                          </h5>
                          <p className="text-xs text-slate-500 mb-4">{result.molecularProfile.descriptions.alkaloids}</p>
                          <div className="flex flex-wrap gap-2">
                            {result.molecularProfile.alkaloids.map((a, i) => <span key={i} className="px-3 py-1 bg-purple-50 text-purple-800 text-[10px] font-black rounded border border-purple-100">{a}</span>)}
                          </div>
                        </div>
                        <div className="institutional-card p-8 border-orange-100 bg-orange-50/5">
                          <h5 className="font-black text-orange-900 mb-6 flex items-center gap-2">
                            <Activity className="w-5 h-5 text-orange-600" /> فلاونوئیدهای هدف
                          </h5>
                          <p className="text-xs text-slate-500 mb-4">{result.molecularProfile.descriptions.flavonoids}</p>
                          <div className="flex flex-wrap gap-2">
                            {result.molecularProfile.flavonoids.map((f, i) => <span key={i} className="px-3 py-1 bg-orange-50 text-orange-800 text-[10px] font-black rounded border border-orange-100">{f}</span>)}
                          </div>
                        </div>
                        <div className="institutional-card p-8 border-emerald-100 bg-emerald-50/5">
                          <h5 className="font-black text-emerald-900 mb-6 flex items-center gap-2">
                            <Leaf className="w-5 h-5 text-emerald-600" /> ترپنوئیدها
                          </h5>
                          <p className="text-xs text-slate-500 mb-4">{result.molecularProfile.descriptions.terpenoids}</p>
                          <div className="flex flex-wrap gap-2">
                            {result.molecularProfile.terpenoids?.map((t, i) => <span key={i} className="px-3 py-1 bg-emerald-50 text-emerald-800 text-[10px] font-black rounded border border-emerald-100">{t}</span>)}
                          </div>
                        </div>
                        <div className="institutional-card p-8 border-sky-100 bg-sky-50/5">
                          <h5 className="font-black text-sky-900 mb-6 flex items-center gap-2">
                            <FlaskConical className="w-5 h-5 text-sky-600" /> سایر متابولیت‌ها
                          </h5>
                          <p className="text-xs text-slate-500 mb-4">{result.molecularProfile.descriptions.otherMetabolites}</p>
                          <div className="flex flex-wrap gap-2">
                            {result.molecularProfile.otherMetabolites?.map((m, i) => <span key={i} className="px-3 py-1 bg-sky-50 text-sky-800 text-[10px] font-black rounded border border-sky-100">{m}</span>)}
                          </div>
                        </div>
                      </div>

                      {result.medicinalProperties && result.medicinalProperties.length > 0 && (
                        <div className="institutional-card p-6 bg-white border-slate-200">
                          <h5 className="font-black text-slate-900 mb-4 flex items-center gap-2">
                            <Leaf className="w-5 h-5 text-emerald-600" /> خواص دارویی
                          </h5>
                          <div className="flex flex-wrap gap-2">
                            {result.medicinalProperties.map((prop, i) => (
                              <span key={i} className="px-3 py-1.5 bg-emerald-50 text-emerald-800 text-xs font-bold rounded-lg border border-emerald-100">
                                {prop}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Scientific Citations in Molecular Tab */}
                      {result.clinicalIndications?.scientificCitations && result.clinicalIndications.scientificCitations.length > 0 && (
                        <div className="institutional-card p-6 bg-white border-slate-200">
                          <h5 className="font-black text-slate-900 mb-4 flex items-center gap-2">
                            <BookOpen className="w-4 h-4 text-indigo-600" /> منابع و ارجاعات علمی
                          </h5>
                          <div className="space-y-3">
                            {result.clinicalIndications.scientificCitations.map((citation, i) => (
                              <div key={i} className="p-4 bg-slate-50 rounded-lg border border-slate-100 flex flex-col gap-2">
                                <p className="text-sm font-bold text-slate-800">{citation.title}</p>
                                <div className="flex items-center justify-between text-xs text-slate-500">
                                  <span className="font-medium">{citation.source}</span>
                                  {citation.url && (
                                    <a href={citation.url} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:text-indigo-800 hover:underline flex items-center gap-1 font-bold">
                                      مشاهده منبع <ExternalLink className="w-3 h-3" />
                                    </a>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {activeTab === 'conservation' && result.conservationAssessment && (
                    <div className="space-y-8 animate-fade">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="institutional-card p-6 bg-white border-slate-200">
                          <h5 className="font-black text-slate-900 mb-2 flex items-center gap-2">
                            <Globe className="w-4 h-4 text-blue-600" /> وضعیت IUCN
                          </h5>
                          <p className="text-2xl font-black text-blue-900">{result.conservationAssessment.iucnStatus}</p>
                          <p className="text-[10px] text-slate-500 mt-1 font-bold uppercase">Red List Category</p>
                        </div>
                        <div className="institutional-card p-6 bg-white border-slate-200">
                          <h5 className="font-black text-slate-900 mb-2 flex items-center gap-2">
                            <ShieldAlert className="w-4 h-4 text-orange-600" /> ضمیمه CITES
                          </h5>
                          <p className="text-2xl font-black text-orange-900">{result.conservationAssessment.citesAppendix}</p>
                          <p className="text-[10px] text-slate-500 mt-1 font-bold uppercase">Trade Regulation</p>
                        </div>
                        <div className="institutional-card p-6 bg-white border-slate-200">
                          <h5 className="font-black text-slate-900 mb-2 flex items-center gap-2">
                            <TrendingUp className="w-4 h-4 text-sky-600" /> ارزش اقتصادی
                          </h5>
                          <p className="text-2xl font-black text-sky-900">{result.conservationAssessment.economicScarcityIndex}</p>
                          <p className="text-[10px] text-slate-500 mt-1 font-bold uppercase">Scarcity Index</p>
                        </div>
                      </div>

                      <div className="institutional-card p-8 bg-slate-50 border-slate-200">
                        <div className="flex items-start gap-4">
                          <div className="p-3 bg-slate-200 rounded-lg text-slate-700">
                            <AlertTriangle className="w-6 h-6" />
                          </div>
                          <div className="space-y-4">
                            <div>
                              <h4 className="text-xl font-black text-slate-900">یادداشت‌های حفاظتی و ارزیابی ریسک</h4>
                              <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-widest">Conservation Assessment Notes</p>
                            </div>
                            <div className="text-sm text-slate-700 leading-relaxed font-medium text-justify">
                              {result.conservationAssessment.conservationNotes}
                            </div>
                            {result.conservationAssessment.marketValueEstimate && (
                              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-sky-100 text-sky-800 text-xs font-bold rounded-full border border-sky-200">
                                تخمین ارزش بازار: {result.conservationAssessment.marketValueEstimate}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="lg:col-span-4 space-y-6">
                   <div className="p-6 bg-slate-800 text-white rounded-2xl shadow-sm relative overflow-hidden group">
                      <h5 className="text-[10px] font-black mb-6 border-b border-slate-700 pb-3 uppercase tracking-[0.2em] text-sky-400">Biological Metrics</h5>
                      <div className="space-y-6 relative z-10">
                         <div>
                            <p className="text-[10px] text-slate-400 font-bold mb-1 uppercase">Confidence Index</p>
                            <div className="flex items-end gap-2 mb-3">
                               <span className="text-3xl font-black">{(result.confidence * 100).toFixed(0)}%</span>
                               <span className="text-[9px] text-sky-400 font-bold mb-1.5 flex items-center gap-1">
                                  <CheckCircle2 className="w-3 h-3" /> VALIDATED
                               </span>
                            </div>
                            <div className="w-full h-2 bg-slate-700 rounded-full overflow-hidden">
                               <div 
                                 className="h-full bg-sky-400 rounded-full transition-all duration-1000 ease-out"
                                 style={{ width: `${(result.confidence * 100).toFixed(0)}%` }}
                               ></div>
                            </div>
                         </div>
                      </div>
                   </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default IdentifyPage;
