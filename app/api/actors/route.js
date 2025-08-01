import axios from "axios";

export async function POST(request) {
  try {
    const { apiKey } = await request.json();

    if (!apiKey) {
      return Response.json({ error: "API key is required" }, { status: 400 });
    }

    const response = await axios.get("https://api.apify.com/v2/acts", {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
    });

    return Response.json(response.data);
  } catch (error) {
    console.error("Error fetching actors:", error);

    if (error.response?.status === 401) {
      return Response.json({ error: "Invalid API key" }, { status: 401 });
    }

    return Response.json(
      {
        error:
          error.response?.data?.error ||
          error.message ||
          "Failed to fetch actors",
      },
      { status: 500 }
    );
  }
}
