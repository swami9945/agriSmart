const API_BASE_URL = "http://127.0.0.1:5000";

export const recommendCrop = async (data) => {
  const { N, P, K, temperature, humidity, ph } = data;
  const response = await fetch(
    `${API_BASE_URL}/api/crop-recommend`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ N, P, K, temperature, humidity, ph }),
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.error || "Crop recommendation failed.");
  }

  return result;
};