import { useQuery } from "@tanstack/react-query";
import { Award, Compass, Eye, HeartHandshake, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import { api } from "../api/endpoints";
import { LoadingState } from "../components/common/States";
import { useSettings } from "../context/SettingsContext";

export function AboutPage() {
  const { settings } = useSettings();
  const { data: projects = [], isLoading } = useQuery({
    queryKey: ["projects-gallery"],
    queryFn: api.getProjectsGallery,
  });

  return (
    <div>
      {/* Hero */}
      <section className="bg-forest py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="rounded-full bg-white/15 px-4 py-1 text-xs font-bold text-sage">
              قصة {settings.company_name}
            </span>
            <h1 className="mt-4 text-3xl font-extrabold sm:text-5xl">
              خبرة {settings.about_experience_years} عاماً في صناعة المساحات الخضراء
            </h1>
            <p className="mt-4 text-base leading-relaxed text-white/85">
              {settings.about_intro ||
                "نجمع بين شغف الطبيعة والخبرة الهندسية والزراعية لنقدم لعملائنا نباتات صحية وخدمات تنسيق حدائق متكاملة تدوم جماليتها لسنوات طويلة."}
            </p>
          </div>
        </div>
      </section>

      {/* Vision, Mission, Values */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-3">
          <div className="card-surface p-7">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sage-light/45 text-forest">
              <Eye className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-xl font-extrabold text-forest">رؤيتنا</h2>
            <p className="mt-2 text-sm leading-relaxed text-dark-text/80">
              {settings.about_vision ||
                "أن نكون الوجهة الأولى في العالم العربي لبيع النباتات وتنسيق الحدائق المستدامة."}
            </p>
          </div>

          <div className="card-surface p-7">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sage-light/45 text-forest">
              <Compass className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-xl font-extrabold text-forest">رسالتنا</h2>
            <p className="mt-2 text-sm leading-relaxed text-dark-text/80">
              {settings.about_mission ||
                "توفير نباتات عالية الجودة وتصاميم حدائق مبتكرة بأسعار مناسبة وخدمة عملاء متميزة."}
            </p>
          </div>

          <div className="card-surface p-7">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sage-light/45 text-forest">
              <HeartHandshake className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-xl font-extrabold text-forest">قيمنا</h2>
            <p className="mt-2 text-sm leading-relaxed text-dark-text/80">
              {settings.about_values ||
                "الجودة، الأمانة، الابتكار، الاستدامة البيئية، والالتزام التام بالمواعيد."}
            </p>
          </div>
        </div>
      </section>

      {/* Experience highlights */}
      <section className="bg-white/75 py-12">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 text-center sm:px-6 md:grid-cols-4 lg:px-8">
          <div className="p-4">
            <p className="text-3xl font-extrabold text-forest">
              +{settings.about_experience_years}
            </p>
            <p className="mt-1 text-sm font-semibold text-dark-text/70">عاماً من الخبرة</p>
          </div>
          <div className="p-4">
            <p className="text-3xl font-extrabold text-forest">+350</p>
            <p className="mt-1 text-sm font-semibold text-dark-text/70">مشروع تنسيق حدائق</p>
          </div>
          <div className="p-4">
            <p className="text-3xl font-extrabold text-forest">+1200</p>
            <p className="mt-1 text-sm font-semibold text-dark-text/70">صنف نباتي وشجري</p>
          </div>
          <div className="p-4">
            <p className="text-3xl font-extrabold text-forest">99%</p>
            <p className="mt-1 text-sm font-semibold text-dark-text/70">رضا العملاء</p>
          </div>
        </div>
      </section>

      {/* Previous Landscaping Projects Gallery */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-sm font-bold text-sage-dark">
              <Award className="h-4 w-4" /> سابقة الأعمال
            </span>
            <h2 className="mt-1 text-2xl font-extrabold text-forest sm:text-3xl">
              معرض مشاريع تنسيق الحدائق السابقة
            </h2>
          </div>
          <Link to="/services" className="btn-primary py-2.5 text-sm">
            اطلب تصميم حديقتك
          </Link>
        </div>

        {isLoading ? (
          <LoadingState message="جاري تحميل معرض المشاريع..." />
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {projects.map((proj) => (
              <div key={proj.id} className="card-surface overflow-hidden">
                <div className="aspect-[16/10] overflow-hidden bg-cream-dark">
                  <img
                    src={
                      proj.display_image ||
                      "https://images.unsplash.com/photo-1558904541-efa843a96f01?auto=format&fit=crop&w=1000&q=80"
                    }
                    alt={proj.title}
                    className="h-full w-full object-cover transition duration-500 hover:scale-105"
                  />
                </div>
                <div className="p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-lg bg-sage-light/45 px-3 py-1 text-xs font-bold text-forest">
                      {proj.category_label}
                    </span>
                    {proj.location && (
                      <span className="flex items-center gap-1 text-xs text-dark-text/65">
                        <MapPin className="h-3.5 w-3.5 text-forest" />
                        {proj.location}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-3 text-lg font-extrabold text-forest">{proj.title}</h3>
                  <p className="mt-2 text-sm text-dark-text/75">{proj.description}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
