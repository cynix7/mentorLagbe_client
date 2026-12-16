const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:5000";

export const getTuitions = async () => {
  try {
    const response = await fetch(`${BASE_URL}/tuitions`);
    return await response.json();
    } catch (error) {
        console.error("Error fetching tuitions:", error);
        throw error;
    }
}