import type { Metadata } from "next";
import { notFound } from "next/navigation";
import IntakeSurveyV42 from "@/components/intake/IntakeSurveyV42";
import { getSession } from "@/lib/intakeStore";

/* Private client intake. Analytics and session replay never start here
   (app/providers), and next.config sends noindex and no-referrer headers. */

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Onboarding intake | Cortex Momentum",
  robots: { index: false, follow: false },
};

export default async function IntakePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const session = await getSession(token);
  if (!session) notFound();

  const name = typeof session.preseed.client_name === "string" ? session.preseed.client_name : "";
  return (
    <main className="bg-slate-950 min-h-screen text-slate-200 font-sans">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-12 pb-20">
        <p className="font-serif font-bold text-white mb-10">Cortex Momentum</p>
        <h1 className="text-3xl md:text-4xl font-serif font-semibold text-white tracking-tight leading-tight mb-5">
          {name ? `${name}: onboarding intake` : "Onboarding intake"}
        </h1>
        {session.status === "completed" ? (
          <p className="text-lg text-slate-300 leading-relaxed">
            Your answers are in. If something needs changing, reply to the email this link came in.
          </p>
        ) : (
          <IntakeSurveyV42 token={token} preseed={session.preseed} saved={session.answers_by_id} />
        )}
      </div>
    </main>
  );
}
