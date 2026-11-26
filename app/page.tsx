import Link from "next/link";
import { MonitorPlay } from "lucide-react";
import BoardDemo from "@/components/BoardDemo";
import Logo from "@/components/Logo";
import SiteFooter from "@/components/SiteFooter";

const WAYS = [
  {
    who: "لو إنت المدرس",
    body: "افتح ملف الشرح PDF أو PowerPoint، شغّل المايك، واشرح زي كل يوم. مفيش حاجة جديدة تتعلمها، ولما الحصة تخلص تقدر تنزّل الشرح كله مكتوب.",
  },
  {
    who: "لو الطالب مش بيسمع كويس",
    body: "كلام المدرس بيظهر على موبايله وهو بيتقال، جنب الشريحة اللي على السبورة. يكبّر الخط براحته، ولو جملة فاتته يطلع يقراها من غير ما يضيع اللي بيتقال دلوقتي.",
  },
  {
    who: "لو الطالب مش بيشوف كويس",
    body: "كل ما المدرس يقلب شريحة بيسمع نغمة صغيرة، وبعدها الشريحة بتتقري بصوت، عربي أو إنجليزي حسب المكتوب. ولو متعود على قارئ الشاشة بتاعه، بيشتغل معاه عادي.",
  },
];

const STEPS = [
  {
    title: "المدرس يفتح الحصة",
    body: "يرفع ملف الشرح ويختار هيشرح بأنهي لغة، فيظهر على الشاشة كود من 5 حروف وQR.",
  },
  {
    title: "الطلاب يدخلوا",
    body: "كل واحد من موبايله يصوّر الـ QR أو يكتب الكود، ويختار: يقرا الكلام ولا يسمع الشرائح.",
  },
  {
    title: "والشرح يمشي عادي",
    body: "المدرس يتكلم ويقلب الشرائح، وكل طالب بيوصله نفس الدرس في نفس اللحظة.",
  },
];

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-4">
        <Logo />
        <Link href="/join" className="btn-ghost">
          معايا كود حصة
        </Link>
      </header>

      <main className="flex-1">
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-20 pt-8 sm:pt-12 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
          <div>
            <h1 className="display text-[2.4rem] sm:text-6xl sm:leading-[1.25]">
              المدرس بيشرح، وكل طالب بيتابع بطريقته.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-loose text-muted">
              كلام المدرس بيظهر مكتوب على موبايل الطالب اللي مش سامع، واللي مكتوب على
              الشرائح بيتقري بصوت للطالب اللي مش شايف. في نفس الحصة، وفي نفس اللحظة.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link href="/present" className="btn-primary h-12 px-6 text-base">
                <MonitorPlay size={18} aria-hidden="true" />
                ابدأ حصة
              </Link>
              <Link href="/join" className="btn-outline h-12 px-6 text-base">
                ادخل حصة بالكود
              </Link>
            </div>
            <p className="mt-5 text-sm text-muted">من غير ما تنزّل برنامج ولا تعمل حساب.</p>
          </div>

          <BoardDemo />
        </section>

        <section aria-labelledby="ways" className="mx-auto max-w-6xl px-5 pb-20">
          <h2 id="ways" className="display text-3xl sm:text-4xl">
            نفس الحصة، بتلات طرق
          </h2>
          <ul className="mt-8">
            {WAYS.map(({ who, body }) => (
              <li
                key={who}
                className="grid gap-2 border-t border-line py-7 sm:grid-cols-[19rem_1fr] sm:gap-10"
              >
                <h3 className="font-display text-xl font-semibold">{who}</h3>
                <p className="max-w-2xl text-lg leading-loose text-muted">{body}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="how" className="bg-board text-chalk">
          <div className="mx-auto max-w-6xl px-5 py-16 sm:py-20">
            <h2 id="how" className="display text-3xl sm:text-4xl">
              بتشتغل إزاي
            </h2>
            <ol className="mt-10 grid gap-10 md:grid-cols-3">
              {STEPS.map((step, index) => (
                <li key={step.title}>
                  <span aria-hidden="true" className="font-display text-5xl font-semibold text-marker">
                    {index + 1}
                  </span>
                  <h3 className="mt-3 text-xl font-bold">{step.title}</h3>
                  <p className="mt-2 leading-loose text-chalk/75">{step.body}</p>
                </li>
              ))}
            </ol>
            <p className="mt-14 border-t border-chalk/15 pt-6 text-sm text-chalk/65">
              جهاز المدرس محتاج Google Chrome أو Microsoft Edge، والطلاب يكونوا على نفس الواي فاي.
            </p>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
