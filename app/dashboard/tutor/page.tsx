import { ReactNode } from "react";
import { BookOpen, CheckCircle2, Users, Crown } from "lucide-react";
import { getApplications } from "@/lib/actions/applications";
import { getTuitions } from "@/lib/api/tuitions";
import { getSession } from "@/lib/core/server";

type StatCardProps = {
  title: string;
  value: string | number;
  icon?: ReactNode;
  description?: string;
  accent?: string;
};

const StatCard = ({
  title,
  value,
  icon,
  description,
  accent = "bg-blue-100 text-blue-600",
}: StatCardProps) => (
  <div className="rounded-xl border bg-white p-5 shadow-sm">
    <div className="flex items-center justify-between">
      <p className="text-sm font-medium text-gray-500">{title}</p>
      {icon && (
        <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${accent}`}>
          {icon}
        </div>
      )}
    </div>
    <p className="mt-3 text-3xl font-bold text-gray-900">{value}</p>
    {description && <p className="mt-1 text-xs text-gray-400">{description}</p>}
  </div>
);

const page = async () => {
  const session = await getSession();
  const userEmail = session?.user?.email;

  const query = userEmail ? `tutorEmail=${encodeURIComponent(userEmail)}` : "";

  const [tuitions, receivedApplicants] = userEmail
    ? await Promise.all([getTuitions(query), getApplications(query)])
    : [[], []];

  const totalTuitions = tuitions?.length ?? 0;

  const activeTuitions =
    tuitions?.filter((t: { approvalStatus?: string }) =>
      ["approved", "active"].includes(t.approvalStatus?.toLowerCase() ?? "")
    ).length ?? 0;

  const totalApplicants = receivedApplicants?.length ?? 0;

  // `premium` may be absent, so anything not strictly true is Free
  const isPro = (session?.user as { premium?: boolean } | undefined)?.premium === true;
  const currentPlan = isPro ? "Pro" : "Free";

  return (
    <div className="space-y-6 p-6">
      <h1 className="text-2xl font-bold">Dashboard Overview</h1>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Tuitions Posted"
          value={totalTuitions}
          icon={<BookOpen size={20} />}
          accent="bg-blue-100 text-blue-600"
        />
        <StatCard
          title="Active / Approved Tuitions"
          value={activeTuitions}
          icon={<CheckCircle2 size={20} />}
          accent="bg-green-100 text-green-600"
        />
        <StatCard
          title="Total Applicants Received"
          value={totalApplicants}
          icon={<Users size={20} />}
          accent="bg-purple-100 text-purple-600"
        />
        <StatCard
          title="Current Plan"
          value={currentPlan}
          icon={<Crown size={20} />}
          accent={isPro ? "bg-yellow-100 text-yellow-600" : "bg-gray-100 text-gray-600"}
          description={isPro ? "Thanks for being a Pro member" : "Upgrade to unlock more features"}
        />
      </div>
    </div>
  );
};

export default page;