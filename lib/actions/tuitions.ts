const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:5000";
interface FormValues {
  title: string
  subject: string
  classLevel: string
  mode: string
  location: string
  monthlyFee: number
  daysPerWeek: number
  description: string
  bannerImage: string
  approvalStatus?: "pending" | "approved" | "rejected"
}

export const postTuition = async (tuitionData: FormValues) => {
  try {
    const response = await fetch(`${BASE_URL}/tuitions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(tuitionData),
    });
    return await response.json();
  } catch (error) {
    console.error("Error posting tuition:", error);
    throw error;
  }
};