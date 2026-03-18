
import React, { useState, useEffect } from 'react';
import { History, Calendar, ChevronLeft, FileText, X, Activity, Pill, Atom, Globe } from 'lucide-react';
import { HistoryItem } from '../types';

const HistoryPage: React.FC = () => {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [selectedItem, setSelectedItem] = useState<HistoryItem | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('plant_history');
    if (saved) setHistory(JSON.parse(saved));
  }, []);

  const clearHistory = () => {
    if (window.confirm('تمامی سوابق تحلیل حذف خواهند شد. ادامه می‌دهید؟')) {
      localStorage.removeItem('plant_history');
      setHistory([]);
    }
  };

  return (
    <div className="space-y-12 animate-fade relative">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-200 pb-12">
        <div className="space-y-2">
          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">آرشیو مرکزی داده‌ها</div>
          <h2 className="text-2xl font-black text-slate-900">سوابق تحلیل گیاهی</h2>
          <p className="text-sm text-slate-500 font-medium">دسترسی به گزارشات تشخیصی و نتایج آزمایشگاهی ثبت شده در پلتفرم.</p>
        </div>
        {history.length > 0 && (
          <button 
            onClick={clearHistory}
            className="px-5 py-2 bg-red-50 text-red-600 text-xs font-bold rounded-full border border-red-100 hover:bg-red-100 transition-all"
          >
            پاکسازی کامل آرشیو
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="bg-white border border-slate-200 border-dashed rounded-lg p-24 text-center space-y-4">
          <History className="w-12 h-12 text-slate-200 mx-auto" />
          <p className="text-base font-bold text-slate-400">هیچ گزارش تحلیلی یافت نشد.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {history.map((item) => (
            <div key={item.id} className="institutional-card group flex flex-col overflow-hidden">
              <div className="relative h-48 overflow-hidden bg-slate-100">
                <img src={item.imageUrl} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" alt={item.result.persianName} />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent"></div>
                <div className="absolute bottom-4 right-4 flex items-center gap-2">
                   <div className="w-2 h-2 rounded-full bg-sky-500 shadow-[0_0_8px_#0ea5e9]"></div>
                   <span className="text-[10px] font-black text-white uppercase tracking-widest">تکمیل شده</span>
                </div>
              </div>
              <div className="p-8 flex-1 flex flex-col space-y-6">
                <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5" />
                    {new Date(item.timestamp).toLocaleDateString('fa-IR')}
                  </div>
                  <span>ID: {item.id.slice(-6)}</span>
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900">{item.result.persianName}</h3>
                  <p className="text-[10px] font-mono text-slate-500 mt-1">{item.result.scientificName}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {item.result.medicinalProperties.slice(0, 2).map((p, idx) => (
                    <span key={idx} className="px-2.5 py-1 bg-slate-50 text-[10px] font-bold text-slate-600 rounded border border-slate-100">{p}</span>
                  ))}
                </div>
                <div className="pt-4 mt-auto">
                  <button 
                    onClick={() => setSelectedItem(item)}
                    className="w-full px-4 py-2.5 bg-slate-800 text-white text-xs font-bold rounded-full flex items-center justify-center gap-2 hover:bg-slate-900 transition-all"
                  >
                    <FileText className="w-4 h-4" />
                    مشاهده گزارش کامل
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detail Modal */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade">
          <div className="bg-white w-full max-w-4xl max-h-[90vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-3">
                 <span className="px-2 py-1 bg-slate-800 text-white text-[9px] font-black rounded-full uppercase">Archive View</span>
                 <span className="text-xs font-bold text-slate-500">{new Date(selectedItem.timestamp).toLocaleDateString('fa-IR')}</span>
              </div>
              <button onClick={() => setSelectedItem(null)} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            
            <div className="overflow-y-auto p-8 space-y-8">
               {/* Header Info */}
               <div className="flex flex-col md:flex-row gap-8">
                 <img src={selectedItem.imageUrl} className="w-32 h-32 rounded-lg object-cover shadow-sm border border-slate-200" />
                 <div className="space-y-3">
                    <div>
                      <h2 className="text-xl font-black text-slate-900">{selectedItem.result.persianName}</h2>
                      <p className="text-sm text-slate-500 font-mono mt-1">{selectedItem.result.scientificName}</p>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed text-justify">{selectedItem.result.description}</p>
                 </div>
               </div>

               {/* Clinical Details */}
               <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 space-y-3">
                  <h3 className="font-black text-slate-800 flex items-center gap-2 text-sm">
                    <Activity className="w-4 h-4 text-sky-500" /> یافته‌های بالینی
                  </h3>
                  <div className="text-xs text-slate-600 leading-relaxed">
                    {selectedItem.result.clinicalIndications.clinicalContext}
                  </div>
               </div>

               {/* Grid Info */}
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="border border-slate-200 p-5 rounded-xl">
                     <h4 className="font-bold text-slate-900 text-sm mb-3 flex items-center gap-2"><Pill className="w-4 h-4 text-blue-600"/> ترکیبات پیشنهادی</h4>
                     <div className="space-y-3">
                        {selectedItem.result.recommendedFormulations.map((f, i) => (
                          <div key={i} className="bg-slate-50 p-3 rounded-lg border border-slate-100 flex flex-col gap-2">
                            <div className="grid grid-cols-2 gap-2 border-b border-slate-200 pb-2">
                              <div>
                                <span className="text-[10px] text-slate-400 font-bold block mb-0.5">نام ترکیب</span>
                                <span className="text-xs font-bold text-slate-800">{f.name}</span>
                              </div>
                              <div>
                                <span className="text-[10px] text-slate-400 font-bold block mb-0.5">دوز مصرفی</span>
                                <span className="text-xs text-slate-600 font-mono">{f.dosage}</span>
                              </div>
                            </div>
                            <div>
                                <span className="text-[10px] text-slate-400 font-bold block mb-1">دستور تهیه</span>
                                <p className="text-xs text-slate-600 leading-relaxed">{f.preparation}</p>
                            </div>
                          </div>
                        ))}
                     </div>
                  </div>
                  <div className="space-y-6">
                    <div className="border border-slate-200 p-5 rounded-xl">
                       <h4 className="font-bold text-slate-900 text-sm mb-3 flex items-center gap-2"><Atom className="w-4 h-4 text-purple-600"/> خواص دارویی</h4>
                       <div className="flex flex-wrap gap-2">
                          {selectedItem.result.medicinalProperties.map((p, i) => (
                             <span key={i} className="px-2 py-1 bg-purple-50 text-purple-800 text-[10px] font-bold rounded">{p}</span>
                          ))}
                       </div>
                    </div>
                    {selectedItem.result.conservationAssessment && (
                      <div className="border border-slate-200 p-5 rounded-xl bg-slate-50">
                         <h4 className="font-bold text-slate-900 text-xs mb-3 flex items-center gap-2"><Globe className="w-4 h-4 text-sky-500"/> ارزیابی حفاظتی</h4>
                         <div className="grid grid-cols-2 gap-4 mb-4">
                           <div>
                             <span className="text-[10px] text-slate-400 font-bold block mb-0.5">وضعیت IUCN</span>
                             <span className="text-xs font-bold text-slate-800">{selectedItem.result.conservationAssessment.iucnStatus}</span>
                           </div>
                           <div>
                             <span className="text-[10px] text-slate-400 font-bold block mb-0.5">ضمیمه CITES</span>
                             <span className="text-xs font-bold text-slate-800">{selectedItem.result.conservationAssessment.citesAppendix}</span>
                           </div>
                         </div>
                         <p className="text-xs text-slate-600 leading-relaxed text-justify">
                           {selectedItem.result.conservationAssessment.conservationNotes}
                         </p>
                      </div>
                    )}
                  </div>
               </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HistoryPage;
