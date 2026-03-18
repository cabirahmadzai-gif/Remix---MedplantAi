
import React from 'react';
import { Link } from 'react-router-dom';
// Fix: Added missing 'Leaf' import from lucide-react
import { Search, Microscope, ShieldCheck, Database, Globe, ChevronLeft, Leaf } from 'lucide-react';

const HomePage: React.FC = () => {
  return (
    <div className="space-y-24 animate-fade">
      {/* Hero Section */}
      <section className="border-b border-slate-200 pb-20">
        <div className="max-w-4xl space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-slate-100 border border-slate-200 rounded-full text-slate-700 text-[10px] font-bold uppercase tracking-wider">
            مرکز بین‌المللی پایش گیاهان دارویی
          </div>
          <h1 className="text-2xl md:text-3xl font-black text-slate-900 leading-[1.3]">
            کدگشایی اسرار طبیعت <span className="text-sky-500">با هوش مصنوعی</span>
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed font-medium max-w-3xl">
            MedPlantAI یک پلتفرم علمی پیشرفته برای شناسایی دقیق، تحلیل مولکولی و ارزیابی ایمنی گیاهان دارویی است که با تکیه بر پایگاه‌های داده جهانی، دانش گیاه‌شناسی را در دسترس پژوهشگران و پزشکان قرار می‌دهد.
          </p>
          <div className="flex flex-wrap gap-4 pt-4">
            <Link 
              to="/identify" 
              className="px-6 py-3 bg-orange-500 text-white font-bold rounded-full hover:bg-orange-600 transition-all flex items-center gap-2 shadow-sm text-sm"
            >
              شروع شناسایی و اسکن
              <ChevronLeft className="w-4 h-4" />
            </Link>
            <Link 
              to="/chat" 
              className="px-6 py-3 bg-white border border-slate-200 text-slate-700 font-bold rounded-full hover:bg-slate-50 transition-all shadow-sm text-sm"
            >
              مشاوره تخصصی فیتوتراپی
            </Link>
          </div>
        </div>
      </section>

      {/* Stats/Credibility */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {[
          { label: 'گونه‌های شناسایی شده', val: '۱۲,۵۰۰+' },
          { label: 'دقت تشخیص مولکولی', val: '۹۸.۴٪' },
          { label: 'تداخلات دارویی ثبت شده', val: '۳,۲۰۰+' },
          { label: 'پژوهش‌های مرجع', val: '۵۰۰+' },
        ].map((stat, i) => (
          <div key={i} className="space-y-1">
            <p className="text-xl font-black text-slate-900">{stat.val}</p>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Key Services */}
      <section className="space-y-12">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-black text-slate-900">حوزه‌های تمرکز استراتژیک</h2>
          <div className="h-px flex-1 mx-8 bg-slate-200"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            {
              icon: <Search className="text-blue-600" />,
              title: 'تشخیص بصری پیشرفته',
              desc: 'استفاده از بینایی مصنوعی در سطح پزشکی برای تفکیک گونه‌های مشابه گیاهی با دقت آزمایشگاهی.'
            },
            {
              icon: <Microscope className="text-sky-600" />,
              title: 'آنالیز متابولیت‌ها',
              desc: 'تحلیل پروفایل بیوشیمیایی گیاه شامل آلکالوئیدها، فلاونوئیدها و ترپنوئیدهای موجود در نمونه.'
            },
            {
              icon: <ShieldCheck className="text-orange-600" />,
              title: 'ارزیابی مخاطرات',
              desc: 'پایش تداخلات دارویی و موارد منع مصرف بر اساس پروتکل‌های ایمنی سازمان‌های جهانی.'
            },
            {
              icon: <Globe className="text-blue-600" />,
              title: 'ارزیابی حفاظتی و ارزش‌گذاری',
              desc: 'بررسی وضعیت انقراض گونه (IUCN)، قوانین تجارت بین‌المللی (CITES) و ارزش اقتصادی گیاهان دارویی.'
            }
          ].map((service, i) => (
            <div key={i} className="institutional-card p-8 space-y-4">
              <div className="w-10 h-10 flex items-center justify-center bg-slate-50 rounded-full">
                {service.icon}
              </div>
              <h3 className="text-sm font-bold text-slate-900">{service.title}</h3>
              <p className="text-xs text-slate-500 leading-relaxed font-medium">
                {service.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Institutional Mission */}
      <section className="bg-slate-800 text-white p-8 md:p-12 rounded-2xl flex flex-col md:flex-row gap-8 items-center">
        <div className="flex-1 space-y-4">
          <h2 className="text-xl font-black">ماموریت ما: علم در خدمت سلامت</h2>
          <p className="text-slate-300 text-sm leading-relaxed">
            ما معتقدیم که ادغام طب سنتی با فناوری‌های نوین می‌تواند فصلی تازه در مدیریت سلامت جهانی باز کند. هدف ما ایجاد پایگاه دانشی قابل اعتماد برای کادر درمان و پژوهشگران است.
          </p>
          <div className="flex gap-6 pt-2">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-sky-400" />
              <span className="text-xs font-bold text-slate-200">دسترسی آزاد علمی</span>
            </div>
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-sky-400" />
              <span className="text-xs font-bold text-slate-200">شفافیت در داده</span>
            </div>
          </div>
        </div>
        <div className="shrink-0 w-24 h-24 md:w-32 md:h-32 bg-slate-700 border border-slate-600 rounded-full flex items-center justify-center">
          <Leaf className="w-10 h-10 text-sky-400" />
        </div>
      </section>

      {/* Footer Disclaimer */}
      <footer className="text-center pt-12 border-t border-slate-200">
        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2">یادداشت حقوقی</p>
        <p className="text-xs text-slate-500 max-w-3xl mx-auto leading-relaxed">
          تمامی اطلاعات ارائه شده جنبه پژوهشی داشته و نباید به عنوان توصیه پزشکی تلقی شود. تایید نهایی مصرف گیاهان دارویی بر عهده پزشک متخصص است.
        </p>
      </footer>
    </div>
  );
};

export default HomePage;
