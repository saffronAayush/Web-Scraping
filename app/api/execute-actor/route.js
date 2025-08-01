import axios from "axios";
const APIFY_API_BASE = "https://api.apify.com/v2";

export async function POST(request) {
  try {
    const { apiKey, actorId, input } = await request.json();

    console.log("Execute Actor Request:");

    if (!apiKey) {
      return Response.json({ error: "API key is required" }, { status: 400 });
    }

    if (!actorId) {
      return Response.json({ error: "Actor ID is required" }, { status: 400 });
    }

    // Start the actor run with the provided input
    const runResponse = await axios.post(
      `${APIFY_API_BASE}/acts/${actorId}/runs?waitForFinish=120`,
      input || {}, // Use the provided input or empty object
      {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
      }
    );

    const runData = runResponse.data.data;

    if (runData.status !== "SUCCEEDED") {
      return Response.json({
        status: "failed",
        error: `Actor run ${runData.status.toLowerCase()}`,
        runId: runData.id,
      });
    }

    const datasetId = runData.defaultDatasetId;

    // Check if input contains resultsLimit and validate it
    let limit = 10; // Default limit
    if (input && input.resultsLimit) {
      const requestedLimit = parseInt(input.resultsLimit);
      if (requestedLimit > 10) {
        return Response.json({
          status: "failed",
          error: `Results limit too high. Please limit resultsLimit to 10 or less and try again.`,
          runId: runData.id,
        });
      }
      limit = requestedLimit;
    }

    const resultsResponse = await axios.get(
      `${APIFY_API_BASE}/datasets/${datasetId}/items?limit=${limit}`,
      {
        headers: { Authorization: `Bearer ${apiKey}` },
      }
    );

    console.log("Execution completed successfully");
    return Response.json({
      status: "success",
      results: resultsResponse.data,
    });
  } catch (error) {
    console.error("Error details:", {
      status: error.response?.status,
      data: error.response?.data,
      message: error.message,
    });

    if (error.response?.status === 401) {
      return Response.json({ error: "Invalid API key" }, { status: 401 });
    }

    if (error.response?.status === 404) {
      return Response.json({ error: "Actor not found" }, { status: 404 });
    }

    return Response.json(
      {
        error:
          error.response?.data?.error ||
          error.message ||
          "Failed to execute actor",
      },
      { status: 500 }
    );
  }
}
