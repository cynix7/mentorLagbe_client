
import { getApplications } from "@/lib/actions/applications";
import { getSession } from "@/lib/core/server";
import Link from "next/link";

interface Application {
  _id : string;
  tuitionId: string;
  title: string;
  tutorName: string;
  tutorEmail: string;
  monthlyFee: number;
  studentId: string;
  studentName: string;
  studentEmail: string;
  phone: string;
  preferredSchedule: string;
  learningNote: string;
  appliedDate: string;
  status: "Pending" | "Approved" | "Rejected";
}

const Page = async () => {
  const session = await getSession();

  const userEmail = session?.user?.email;

  const applications: Application[] = userEmail
    ? await getApplications(`applicantEmail=${encodeURIComponent(userEmail)}`)
    : [];


  const isPremium = session?.user?.premium === true;

  const userName = session?.user?.name || "Student";


  return (
    <div className="min-h-screen bg-[#f8f8ff]">
      <div className="max-w-7xl mx-auto px-5 md:px-8 py-12">

        {/* Heading */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5 mb-10">
          <div>
            <p className="text-sm font-semibold text-[#6246ea] mb-2">
              MentorLagbe / Dashboard
            </p>

            <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
              My Applications
            </h1>

            <p className="text-gray-500 mt-2">
              Welcome back, {userName}! Manage your tuition applications here.
            </p>
          </div>

          {/* Membership */}
          <div className="bg-white border border-gray-200 rounded-2xl p-4 flex items-center gap-3 shadow-sm">
            <div className="w-11 h-11 rounded-xl bg-purple-100 flex items-center justify-center text-xl">
              {isPremium ? "👑" : "🎓"}
            </div>

            <div>
              <p className="text-xs text-gray-500">
                Your Membership
              </p>
              <p className="font-bold text-gray-900">
                {isPremium ? "Premium Member" : "Free Member"}
              </p>
            </div>

            <span
              className={`ml-2 text-xs font-semibold px-3 py-1 rounded-full ${isPremium
                  ? "bg-purple-100 text-purple-700"
                  : "bg-gray-100 text-gray-600"
                }`}
            >
              {isPremium ? "PRO" : "FREE"}
            </span>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-10">

          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
            <p className="text-gray-500 text-sm">Total Applications</p>
            <h2 className="text-3xl font-bold text-gray-900 mt-2">
              {applications.length}
            </h2>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
            <p className="text-gray-500 text-sm">Pending Applications</p>
            <h2 className="text-3xl font-bold text-yellow-600 mt-2">
              {applications.filter(
                (app) => app.status === "Pending"
              ).length}
            </h2>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
            <p className="text-gray-500 text-sm">Accepted Applications</p>
            <h2 className="text-3xl font-bold text-green-600 mt-2">
              {applications.filter(
                (app) => app.status === "Approved"
              ).length}
            </h2>
          </div>

        </div>

        {/* Applications Table Heading */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900">
            Recent Applications
          </h2>

          <p className="text-gray-500 mt-1">
            Track the progress of your submitted applications.
          </p>
        </div>

        {/* Applications Table */}
        {applications.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center">
            <div className="text-5xl mb-4">📚</div>

            <h3 className="text-xl font-bold text-gray-900">
              No Applications Yet
            </h3>

            <p className="text-gray-500 mt-2 mb-6">
              You haven&apost applied for any tuition yet.
              Explore available tuition opportunities.
            </p>

            <Link
              href="/tuitions"
              className="inline-block bg-[#5738ed] hover:bg-[#4527d5] text-white font-semibold px-6 py-3 rounded-xl transition"
            >
              Browse Tuitions →
            </Link>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">

            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">

                {/* Table Header */}
                <thead className="bg-purple-50 text-gray-700 border-b border-gray-200">
                  <tr>
                    <th className="px-5 py-4 font-semibold">#</th>
                    <th className="px-5 py-4 font-semibold">Tuition Title</th>
                    <th className="px-5 py-4 font-semibold">Tutor</th>
                    <th className="px-5 py-4 font-semibold">Monthly Fee</th>
                    <th className="px-5 py-4 font-semibold">Schedule</th>
                    <th className="px-5 py-4 font-semibold">Applied Date</th>
                    <th className="px-5 py-4 font-semibold">Status</th>
                  </tr>
                </thead>

                {/* Table Body */}
                <tbody className="divide-y divide-gray-100">

                  {applications.map((app, index) => (
                    <tr
                      key={app._id ||`application-${index}`}
                      className="hover:bg-purple-50/40 transition-colors"
                    >
                      <td className="px-5 py-4 text-gray-500">
                        {index + 1}
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-semibold text-gray-900 min-w-32">
                          {app.title || "Untitled tuition"}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-medium text-gray-800">
                          {app.tutorName || "Unknown tutor"}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {app.tutorEmail}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <span className="font-bold text-[#5738ed] whitespace-nowrap">
                          ৳{Number(app.monthlyFee || 0).toLocaleString("en-BD")}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-gray-600 min-w-48">
                        {app.preferredSchedule || "—"}
                      </td>

                      <td className="px-5 py-4 text-gray-600 whitespace-nowrap">
                        {app.appliedDate
                          ? new Date(app.appliedDate).toLocaleDateString(
                            "en-GB",
                            {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            }
                          )
                          : "—"}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full whitespace-nowrap ${app.status === "Pending"
                              ? "bg-yellow-100 text-yellow-700"
                              : app.status === "Approved"
                                ? "bg-green-100 text-green-700"
                                : "bg-red-100 text-red-700"
                            }`}
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-current" />
                          {app.status || "Pending"}
                        </span>
                      </td>
                    </tr>
                  ))}

                </tbody>
              </table>
            </div>

            {/* Table Footer */}
            <div className="px-5 py-4 border-t border-gray-100 flex justify-between items-center">
              <p className="text-sm text-gray-500">
                Showing{" "}
                <span className="font-semibold text-gray-900">
                  {applications.length}
                </span>{" "}
                applications
              </p>
            </div>

          </div>
        )}

      </div>
    </div>
  );

};

export default Page;
