import React, { useState, useMemo } from 'react';
import { FlaskConical, Search, AlertCircle, ShieldCheck, Activity, Pill, FileDown, Loader2, Zap, Stethoscope, HeartPulse, CheckCircle2, ChevronDown, Leaf, BookOpen, ExternalLink, HelpCircle } from 'lucide-react';
import { analyzeChemicalCompound, diagnoseAndPrescribe } from '../services/geminiService';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip } from 'recharts';

const CitationsViewer = ({ citations }: { citations: any[] }) => {
  const [isOpen, setIsOpen] = useState(false);

  if (!citations || citations.length === 0) return null;

  return (
    <div className="mt-4 pt-4 border-t border-slate-100">
      <button 
        onClick={(e) => { e.stopPropagation(); setIsOpen(!isOpen); }}
        className="flex items-center justify-between w-full group py-2 hover:bg-slate-50 rounded px-2 -mx-2 transition-colors"
      >
        <span className="flex items-center gap-2 text-xs font-bold text-slate-500 group-hover:text-indigo-600 transition-colors">
          <BookOpen className="w-4 h-4" />
          منابع و استنادات علمی
        </span>
        <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-300 ${isOpen ? 'rotate-180 text-indigo-600' : ''}`} />
      </button>
      
      <div className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
        <div className="overflow-hidden">
          <div className="space-y-3 bg-slate-50/50 p-4 rounded-lg border border-slate-100 mt-2">
            {citations.map((citation, i) => (
              <div key={i} className="flex flex-col gap-1 p-3 bg-white rounded-lg border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                <p className="text-xs font-bold text-slate-800 leading-tight">{citation.title}</p>
                <div className="flex items-center justify-between text-[10px] text-slate-500 mt-1">
                  <span className="font-medium truncate max-w-[70%]">{citation.source}</span>
                  {citation.url && (
                    <a 
                      href={citation.url} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="text-indigo-600 hover:text-indigo-800 hover:underline flex items-center gap-1 font-bold shrink-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      مشاهده منبع <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const PharmaPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'analysis' | 'diagnosis'>('analysis');
  
  // Analysis State
  const [compoundName, setCompoundName] = useState('');
  const [loadingAnalysis, setLoadingAnalysis] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  // Diagnosis State
  const [symptoms, setSymptoms] = useState('');
  const [loadingDiagnosis, setLoadingDiagnosis] = useState(false);
  const [diagnosisResult, setDiagnosisResult] = useState<any | null>(null);
  const [diagnosisError, setDiagnosisError] = useState<string | null>(null);

  // Accordion State
  const [openAccordion, setOpenAccordion] = useState<string | null>('mechanism');

  const toggleAccordion = (section: string) => {
    setOpenAccordion(openAccordion === section ? null : section);
  };

  const chartData = useMemo(() => {
    if (!analysisResult) return [];
    return [
      { subject: 'موارد مصرف', A: analysisResult.indications?.length || 0, fullMark: 10 },
      { subject: 'خواص دارویی', A: analysisResult.medicinalProperties?.length || 0, fullMark: 10 },
      { subject: 'تداخلات', A: analysisResult.interactions?.length || 0, fullMark: 10 },
      { subject: 'منع مصرف', A: analysisResult.contraindications?.length || 0, fullMark: 10 },
    ];
  }, [analysisResult]);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!compoundName.trim()) {
      setAnalysisError('لطفاً نام ترکیب دارویی را وارد کنید.');
      return;
    }
    if (loadingAnalysis) return;

    setLoadingAnalysis(true);
    setAnalysisError(null);
    setAnalysisResult(null);

    try {
      const analysis = await analyzeChemicalCompound(compoundName);
      setAnalysisResult(analysis);
    } catch (err: any) {
      setAnalysisError(err.message || 'خطا در تحلیل ترکیب شیمیایی.');
    } finally {
      setLoadingAnalysis(false);
    }
  };

  const handleDiagnose = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!symptoms.trim() || loadingDiagnosis) return;

    setLoadingDiagnosis(true);
    setDiagnosisError(null);
    setDiagnosisResult(null);

    try {
      const diagnosis = await diagnoseAndPrescribe(symptoms);
      setDiagnosisResult(diagnosis);
    } catch (err: any) {
      setDiagnosisError(err.message || 'خطا در تشخیص بیماری.');
    } finally {
      setLoadingDiagnosis(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-200 pb-8 no-print">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-slate-100 text-slate-700 text-[10px] font-bold rounded-full border border-slate-200 uppercase tracking-tighter">
            <FlaskConical className="w-3 h-3" />
            بخش فارماکولوژی و تشخیص بالینی
          </div>
          <h2 className="text-2xl font-black text-slate-900">تحلیل دارویی و تشخیص امراض</h2>
          <p className="text-sm text-slate-500 font-medium">بررسی ترکیبات شیمیایی و سیستم هوشمند پیشنهاد دارو بر اساس علائم بالینی.</p>
        </div>
        {(analysisResult || diagnosisResult) && (
          <button onClick={() => window.print()} className="flex items-center gap-2 px-6 py-3 bg-slate-800 text-white text-sm font-bold rounded-full shadow-sm hover:bg-slate-900 transition-all">
            <FileDown className="w-4 h-4" />
            خروجی گزارش
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-4 border-b border-slate-200 no-print">
        <button
          onClick={() => setActiveTab('analysis')}
          className={`pb-4 px-2 text-sm font-bold transition-all border-b-2 ${activeTab === 'analysis' ? 'border-sky-500 text-sky-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
        >
          <div className="flex items-center gap-2">
            <FlaskConical className="w-4 h-4" />
            تحلیل دارویی شیمیایی
          </div>
        </button>
        <button
          onClick={() => setActiveTab('diagnosis')}
          className={`pb-4 px-2 text-sm font-bold transition-all border-b-2 ${activeTab === 'diagnosis' ? 'border-sky-500 text-sky-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
        >
          <div className="flex items-center gap-2">
            <Stethoscope className="w-4 h-4" />
            تشخیص امراض و تجویز
          </div>
        </button>
      </div>

      {/* Analysis Tab Content */}
      {activeTab === 'analysis' && (
        <div className="space-y-8">
          {!analysisResult && (
            <div className="max-w-2xl mx-auto">
              <div className="bg-white border border-slate-200 rounded-xl p-8 shadow-sm">
                <h3 className="text-lg font-black text-slate-900 mb-6 flex items-center gap-2">
                  <Search className="w-5 h-5 text-sky-500" /> جستجوی ترکیب دارویی
                </h3>
                <form onSubmit={handleAnalyze} className="space-y-6">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-2">نام ترکیب یا دارو (فارسی یا انگلیسی)</label>
                    <input
                      type="text"
                      value={compoundName}
                      onChange={(e) => setCompoundName(e.target.value)}
                      placeholder="مثال: Aspirin, Ibuprofen, Curcumin..."
                      className="w-full h-12 bg-slate-50 border border-slate-300 rounded-lg px-4 focus:outline-none focus:border-sky-500 focus:bg-white transition-all text-sm font-bold text-slate-900 placeholder:text-slate-400"
                    />
                  </div>
                  
                  {analysisError && (
                    <div className="p-4 bg-red-50 border border-red-100 rounded-lg flex items-start gap-3 text-red-700">
                      <AlertCircle className="w-5 h-5 shrink-0" />
                      <p className="text-sm font-medium">{analysisError}</p>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loadingAnalysis}
                    className="w-full h-12 bg-sky-500 hover:bg-sky-600 text-white rounded-lg font-bold text-sm shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {loadingAnalysis ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        در حال پردازش...
                      </>
                    ) : (
                      <>
                        <Zap className="w-5 h-5" />
                        شروع آنالیز شیمیایی
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>
          )}

          {analysisResult && (
            <div className="space-y-8 animate-slide">
              <div className="bg-white border border-slate-200 p-8 rounded-xl shadow-sm relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1.5 h-full bg-sky-500 no-print"></div>
                <div className="flex flex-col lg:flex-row gap-8 items-start">
                  <div className="flex-1 space-y-4">
                    <div className="flex items-center gap-4">
                       <span className="px-3 py-1 text-[10px] font-black rounded-full border bg-sky-50 text-sky-700 border-sky-100">
                         گزارش تحلیل فارماکولوژیک
                       </span>
                    </div>
                    <div>
                       <div className="flex items-center gap-2">
                         <h3 className="text-2xl font-black text-slate-900">{analysisResult.name}</h3>
                         <a 
                           href={`https://pubchem.ncbi.nlm.nih.gov/#query=${encodeURIComponent(analysisResult.name)}`} 
                           target="_blank" 
                           rel="noopener noreferrer"
                           className="text-slate-400 hover:text-sky-600 transition-colors"
                           title="مشاهده در PubChem"
                         >
                           <ExternalLink className="w-5 h-5" />
                         </a>
                       </div>
                       <p className="text-sm font-mono text-slate-500 mt-1">{analysisResult.iupacName}</p>
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed font-medium text-justify">{analysisResult.description}</p>
                    
                    {/* Medicinal Properties Tags Summary */}
                    {analysisResult.medicinalProperties && analysisResult.medicinalProperties.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-3">
                        {analysisResult.medicinalProperties.slice(0, 5).map((prop: string, i: number) => (
                          <span key={i} className="px-2.5 py-1 bg-emerald-50 border border-emerald-100 text-emerald-700 text-[10px] font-bold rounded-full">
                            {prop}
                          </span>
                        ))}
                        {analysisResult.medicinalProperties.length > 5 && (
                          <span className="px-2.5 py-1 bg-slate-50 border border-slate-100 text-slate-500 text-[10px] font-bold rounded-full">
                            +{analysisResult.medicinalProperties.length - 5} مورد دیگر
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-8 space-y-4">
                  {/* Mechanism of Action Accordion */}
                  <div className={`institutional-card bg-white border-slate-200 overflow-hidden transition-all duration-300 ${openAccordion === 'mechanism' ? 'ring-2 ring-sky-500/20 border-sky-200 shadow-md' : ''}`}>
                    <button 
                      onClick={() => toggleAccordion('mechanism')}
                      className={`w-full flex items-center justify-between p-6 transition-colors ${openAccordion === 'mechanism' ? 'bg-sky-50/50' : 'bg-slate-50 hover:bg-slate-100'}`}
                    >
                      <h4 className={`font-black flex items-center gap-2 transition-colors ${openAccordion === 'mechanism' ? 'text-sky-900' : 'text-slate-900'}`}>
                        <Activity className={`w-5 h-5 ${openAccordion === 'mechanism' ? 'text-sky-600' : 'text-slate-400'}`} /> مکانیسم اثر (Mechanism of Action)
                      </h4>
                      <ChevronDown className={`w-5 h-5 transition-transform duration-300 ${openAccordion === 'mechanism' ? 'rotate-180 text-sky-600' : 'text-slate-400'}`} />
                    </button>
                    <div className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${openAccordion === 'mechanism' ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                      <div className="overflow-hidden">
                        <div className="p-6 border-t border-sky-100 bg-white space-y-6">
                          <p className="text-sm text-slate-600 leading-relaxed font-medium text-justify">
                            {analysisResult.mechanismOfAction}
                          </p>
                          
                          <CitationsViewer citations={analysisResult.scientificCitations} />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Medicinal Properties Accordion */}
                  {analysisResult.medicinalProperties && analysisResult.medicinalProperties.length > 0 && (
                    <div className={`institutional-card bg-white border-slate-200 overflow-hidden transition-all duration-300 ${openAccordion === 'medicinalProperties' ? 'ring-2 ring-emerald-500/20 border-emerald-200 shadow-md' : ''}`}>
                      <button 
                        onClick={() => toggleAccordion('medicinalProperties')}
                        className={`w-full flex items-center justify-between p-6 transition-colors ${openAccordion === 'medicinalProperties' ? 'bg-emerald-50/50' : 'bg-slate-50 hover:bg-slate-100'}`}
                      >
                        <h4 className={`font-black flex items-center gap-2 transition-colors ${openAccordion === 'medicinalProperties' ? 'text-emerald-900' : 'text-slate-900'}`}>
                          <Leaf className={`w-5 h-5 ${openAccordion === 'medicinalProperties' ? 'text-emerald-600' : 'text-slate-400'}`} /> خواص دارویی
                        </h4>
                        <ChevronDown className={`w-5 h-5 transition-transform duration-300 ${openAccordion === 'medicinalProperties' ? 'rotate-180 text-emerald-600' : 'text-slate-400'}`} />
                      </button>
                      <div className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${openAccordion === 'medicinalProperties' ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                        <div className="overflow-hidden">
                          <div className="p-6 border-t border-emerald-100 bg-white">
                            <div className="flex flex-wrap gap-2">
                              {analysisResult.medicinalProperties.map((prop: string, i: number) => (
                                <span key={i} className="px-3 py-1.5 bg-emerald-50 border border-emerald-200 text-xs font-bold rounded-lg text-emerald-800">{prop}</span>
                              ))}
                            </div>
                            
                            <CitationsViewer citations={analysisResult.scientificCitations} />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Indications Accordion */}
                  <div className={`institutional-card bg-white border-slate-200 overflow-hidden transition-all duration-300 ${openAccordion === 'indications' ? 'ring-2 ring-sky-500/20 border-sky-200 shadow-md' : ''}`}>
                    <button 
                      onClick={() => toggleAccordion('indications')}
                      className={`w-full flex items-center justify-between p-6 transition-colors ${openAccordion === 'indications' ? 'bg-sky-50/50' : 'bg-slate-50 hover:bg-slate-100'}`}
                    >
                      <h4 className={`font-black flex items-center gap-2 transition-colors ${openAccordion === 'indications' ? 'text-sky-900' : 'text-slate-900'}`}>
                        <Pill className={`w-5 h-5 ${openAccordion === 'indications' ? 'text-sky-600' : 'text-slate-400'}`} /> موارد مصرف بالینی
                      </h4>
                      <ChevronDown className={`w-5 h-5 transition-transform duration-300 ${openAccordion === 'indications' ? 'rotate-180 text-sky-600' : 'text-slate-400'}`} />
                    </button>
                    <div className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${openAccordion === 'indications' ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                      <div className="overflow-hidden">
                        <div className="p-6 border-t border-sky-100 bg-white space-y-6">
                          <div className="flex flex-wrap gap-2">
                            {analysisResult.indications.map((ind: string, i: number) => (
                              <span key={i} className="px-3 py-1.5 bg-slate-50 border border-slate-200 text-xs font-bold rounded-lg text-slate-700">{ind}</span>
                            ))}
                          </div>

                          <CitationsViewer citations={analysisResult.scientificCitations} />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Interactions Accordion */}
                  <div className={`institutional-card bg-white border-slate-200 overflow-hidden transition-all duration-300 ${openAccordion === 'interactions' ? 'ring-2 ring-orange-500/20 border-orange-200 shadow-md' : ''}`}>
                    <button 
                      onClick={() => toggleAccordion('interactions')}
                      className={`w-full flex items-center justify-between p-6 transition-colors ${openAccordion === 'interactions' ? 'bg-orange-50/80' : 'bg-orange-50/30 hover:bg-orange-50/50'}`}
                    >
                      <h4 className={`font-black flex items-center gap-2 transition-colors ${openAccordion === 'interactions' ? 'text-orange-900' : 'text-orange-800'}`}>
                        <AlertCircle className={`w-5 h-5 ${openAccordion === 'interactions' ? 'text-orange-600' : 'text-orange-400'}`} /> تداخلات دارویی مهم
                      </h4>
                      <ChevronDown className={`w-5 h-5 transition-transform duration-300 ${openAccordion === 'interactions' ? 'rotate-180 text-orange-600' : 'text-orange-400'}`} />
                    </button>
                    <div className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${openAccordion === 'interactions' ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                      <div className="overflow-hidden">
                        <div className="p-6 border-t border-orange-100 bg-orange-50/10">
                          <ul className="space-y-3">
                            {analysisResult.interactions.map((interaction: string, i: number) => (
                              <li key={i} className="text-sm text-orange-800 font-medium flex items-start gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-orange-400 mt-2 shrink-0"></span>
                                {interaction}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Contraindications Accordion */}
                  <div className={`institutional-card bg-white border-slate-200 overflow-hidden transition-all duration-300 ${openAccordion === 'contraindications' ? 'ring-2 ring-red-500/20 border-red-200 shadow-md' : ''}`}>
                    <button 
                      onClick={() => toggleAccordion('contraindications')}
                      className={`w-full flex items-center justify-between p-6 transition-colors ${openAccordion === 'contraindications' ? 'bg-red-50/80' : 'bg-red-50/30 hover:bg-red-50/50'}`}
                    >
                      <h4 className={`font-black flex items-center gap-2 transition-colors ${openAccordion === 'contraindications' ? 'text-red-900' : 'text-red-800'}`}>
                        <ShieldCheck className={`w-5 h-5 ${openAccordion === 'contraindications' ? 'text-red-600' : 'text-red-400'}`} /> موارد منع مصرف (Contraindications)
                      </h4>
                      <ChevronDown className={`w-5 h-5 transition-transform duration-300 ${openAccordion === 'contraindications' ? 'rotate-180 text-red-600' : 'text-red-400'}`} />
                    </button>
                    <div className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${openAccordion === 'contraindications' ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                      <div className="overflow-hidden">
                        <div className="p-6 border-t border-red-100 bg-red-50/10">
                          <ul className="space-y-3">
                            {analysisResult.contraindications.map((contra: string, i: number) => (
                              <li key={i} className="text-sm text-red-800 font-medium flex items-start gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-red-400 mt-2 shrink-0"></span>
                                {contra}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-4 space-y-6">
                   <div className="p-6 bg-slate-800 text-white rounded-2xl shadow-sm relative overflow-hidden group">
                      <h5 className="text-[10px] font-black mb-6 border-b border-slate-700 pb-3 uppercase tracking-[0.2em] text-sky-400">Chemical Properties</h5>
                      <div className="space-y-6 relative z-10">
                         <div>
                            <p className="text-[10px] text-slate-400 font-bold mb-1 uppercase">Molecular Formula</p>
                            <p className="text-lg font-mono font-bold text-white">{analysisResult.molecularFormula}</p>
                         </div>
                         <div>
                            <p className="text-[10px] text-slate-400 font-bold mb-1 uppercase">Molecular Weight</p>
                            <p className="text-lg font-mono font-bold text-white">{analysisResult.molecularWeight} <span className="text-xs text-slate-500">g/mol</span></p>
                         </div>
                      </div>
                   </div>

                   {/* Radar Chart for Compound Profile */}
                   <div className="p-6 bg-white border border-slate-200 rounded-2xl shadow-sm">
                      <h5 className="text-xs font-black mb-4 text-slate-900 flex items-center gap-2">
                        <Activity className="w-4 h-4 text-sky-500" /> پروفایل دارویی
                      </h5>
                      <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <RadarChart cx="50%" cy="50%" outerRadius="70%" data={chartData}>
                            <PolarGrid stroke="#e2e8f0" />
                            <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 10, fontWeight: 'bold' }} />
                            <PolarRadiusAxis angle={30} domain={[0, 'dataMax + 2']} tick={false} axisLine={false} />
                            <Radar name="تعداد موارد" dataKey="A" stroke="#0ea5e9" fill="#38bdf8" fillOpacity={0.5} />
                            <Tooltip 
                              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                              itemStyle={{ color: '#0f172a', fontWeight: 'bold', fontSize: '12px' }}
                              labelStyle={{ color: '#64748b', fontSize: '10px', marginBottom: '4px' }}
                            />
                          </RadarChart>
                        </ResponsiveContainer>
                      </div>
                   </div>
                   
                   <button 
                     onClick={() => {setAnalysisResult(null); setCompoundName('');}}
                     className="w-full py-3 bg-white border border-slate-200 text-slate-700 text-sm font-bold rounded-xl hover:bg-slate-50 transition-all shadow-sm no-print"
                   >
                     تحلیل ترکیب جدید
                   </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Diagnosis Tab Content */}
      {activeTab === 'diagnosis' && (
        <div className="space-y-8">
          {!diagnosisResult && (
            <div className="max-w-2xl mx-auto">
              <div className="bg-white border border-slate-200 rounded-xl p-8 shadow-sm">
                <h3 className="text-lg font-black text-slate-900 mb-6 flex items-center gap-2">
                  <Stethoscope className="w-5 h-5 text-sky-500" /> تشخیص بیماری و تجویز دارو
                </h3>
                <form onSubmit={handleDiagnose} className="space-y-6">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-2">شرح علائم بالینی بیمار</label>
                    <textarea
                      value={symptoms}
                      onChange={(e) => setSymptoms(e.target.value)}
                      placeholder="علائم بیمار را به دقت شرح دهید (مثال: تب بالا، سرفه خشک، تنگی نفس، درد قفسه سینه...)"
                      className="w-full h-32 bg-slate-50 border border-slate-300 rounded-lg p-4 focus:outline-none focus:border-sky-500 focus:bg-white transition-all text-sm font-medium text-slate-900 placeholder:text-slate-400 resize-none"
                    />
                  </div>
                  
                  {diagnosisError && (
                    <div className="p-4 bg-red-50 border border-red-100 rounded-lg flex items-start gap-3 text-red-700">
                      <AlertCircle className="w-5 h-5 shrink-0" />
                      <p className="text-sm font-medium">{diagnosisError}</p>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={!symptoms.trim() || loadingDiagnosis}
                    className="w-full h-12 bg-sky-500 hover:bg-sky-600 text-white rounded-lg font-bold text-sm shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {loadingDiagnosis ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        در حال پردازش...
                      </>
                    ) : (
                      <>
                        <HeartPulse className="w-5 h-5" />
                        شروع تشخیص هوشمند
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>
          )}

          {diagnosisResult && (
            <div className="space-y-8 animate-slide">
              {/* Warning Section */}
              {diagnosisResult.warning && (
                <div className="bg-red-50 border border-red-200 p-6 rounded-xl shadow-sm flex items-start gap-4">
                  <AlertCircle className="w-6 h-6 text-red-600 shrink-0 mt-1" />
                  <div>
                    <h4 className="text-red-900 font-black mb-1">هشدار پزشکی</h4>
                    <p className="text-red-800 text-sm font-medium leading-relaxed">{diagnosisResult.warning}</p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Diagnoses */}
                <div className="space-y-6">
                  <h3 className="text-lg font-black text-slate-900 flex items-center gap-2 border-b border-slate-200 pb-2">
                    <Activity className="w-5 h-5 text-sky-500" /> تشخیص‌های احتمالی
                  </h3>
                  <div className="space-y-4">
                    {diagnosisResult.possibleDiagnoses.map((diag: any, i: number) => (
                      <div key={i} className="institutional-card p-5 bg-white border-slate-200">
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-bold text-slate-900">{diag.condition}</h4>
                          <span className={`px-2 py-1 text-[10px] font-bold rounded-full ${
                            diag.probability === 'بالا' ? 'bg-red-100 text-red-700' :
                            diag.probability === 'متوسط' ? 'bg-orange-100 text-orange-700' :
                            'bg-sky-100 text-sky-700'
                          }`}>
                            احتمال: {diag.probability}
                          </span>
                        </div>
                        <p className="text-sm text-slate-600 leading-relaxed">{diag.description}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recommended Drugs */}
                <div className="space-y-6">
                  <h3 className="text-lg font-black text-slate-900 flex items-center gap-2 border-b border-slate-200 pb-2">
                    <Pill className="w-5 h-5 text-sky-500" /> داروهای پیشنهادی
                  </h3>
                  <div className="space-y-4">
                    {diagnosisResult.recommendedDrugs.map((drug: any, i: number) => (
                      <div key={i} className="institutional-card p-5 bg-white border-slate-200">
                        <div className="flex justify-between items-start mb-3">
                          <h4 className="font-bold text-slate-900 text-lg">{drug.name}</h4>
                          <span className="px-2 py-1 bg-slate-100 text-slate-600 text-[10px] font-bold rounded-full border border-slate-200">
                            {drug.class}
                          </span>
                        </div>
                        <div className="space-y-2 text-sm">
                          <div className="flex items-start gap-2">
                            <span className="font-bold text-slate-700 shrink-0">دسته دارویی:</span>
                            <span className="text-slate-600">{drug.class} - {drug.classDescription}</span>
                          </div>
                          <div className="flex items-start gap-2">
                            <span className="font-bold text-slate-700 shrink-0">دوز پیشنهادی:</span>
                            <span className="text-slate-600">{drug.dosage}</span>
                          </div>
                          <div className="flex items-start gap-2">
                            <span className="font-bold text-slate-700 shrink-0">مکانیسم اثر:</span>
                            <span className="text-slate-600">{drug.mechanism}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Follow-up Questions */}
              {diagnosisResult.followUpQuestions && diagnosisResult.followUpQuestions.length > 0 && (
                <div className="bg-indigo-50 border border-indigo-200 p-6 rounded-xl shadow-sm">
                  <h3 className="text-md font-black text-indigo-900 mb-4 flex items-center gap-2">
                    <HelpCircle className="w-5 h-5 text-indigo-600" /> سوالات تکمیلی جهت تشخیص دقیق‌تر
                  </h3>
                  <ul className="space-y-3">
                    {diagnosisResult.followUpQuestions.map((question: string, i: number) => (
                      <li key={i} className="flex items-start gap-3 text-sm text-indigo-800 font-medium bg-white p-3 rounded-lg border border-indigo-100">
                        <span className="flex items-center justify-center w-5 h-5 bg-indigo-100 text-indigo-600 rounded-full text-xs font-bold shrink-0">{i + 1}</span>
                        <span className="leading-relaxed">{question}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Lifestyle Advice */}
              <div className="bg-slate-50 border border-slate-200 p-6 rounded-xl shadow-sm">
                <h3 className="text-md font-black text-slate-900 mb-4 flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-sky-500" /> توصیه‌های مراقبتی و سبک زندگی
                </h3>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {diagnosisResult.lifestyleAdvice.map((advice: string, i: number) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-slate-700 font-medium">
                      <CheckCircle2 className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />
                      <span className="leading-relaxed">{advice}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex justify-end no-print">
                <button 
                  onClick={() => {setDiagnosisResult(null); setSymptoms('');}}
                  className="px-6 py-3 bg-white border border-slate-200 text-slate-700 text-sm font-bold rounded-xl hover:bg-slate-50 transition-all shadow-sm"
                >
                  تشخیص مورد جدید
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default PharmaPage;
