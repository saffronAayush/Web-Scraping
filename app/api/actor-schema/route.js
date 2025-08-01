import axios from "axios";

export async function POST(request) {
  try {
    const { apiKey, actorId: actorIdOrName } = await request.json();

    console.log("Actor Schema Request:", { actorIdOrName });

    if (!apiKey) {
      return Response.json({ error: "API key is required" }, { status: 400 });
    }

    if (!actorIdOrName) {
      return Response.json(
        { error: "Actor ID or username~name is required" },
        { status: 400 }
      );
    }

    // Fetch actor details with full source files
    const response = await axios.get(
      `https://api.apify.com/v2/acts/${actorIdOrName}?token=${apiKey}`,
      {
        headers: { "Content-Type": "application/json" },
      }
    );

    const actorData = response.data.data;
    const sourceFiles = actorData?.versions?.[0]?.sourceFiles || [];

    // Find the input_schema.json file
    const schemaFile = sourceFiles.find(
      (file) => file.name === ".actor/input_schema.json"
    );

    let schemaContent = null;
    let schemaNote = null;

    if (schemaFile) {
      try {
        schemaContent = JSON.parse(schemaFile.content);
      } catch (err) {
        console.error("Failed to parse schema JSON:", err);
        return Response.json(
          { error: "Invalid schema JSON format" },
          { status: 500 }
        );
      }
    } else {
      // No schema found, but we don't throw error
      schemaNote = "This actor does not define an input schema.";
    }

    return Response.json({
      schema: schemaContent || null,
      note: schemaNote,
      checkSchemaHere: `https://console.apify.com/actors/${actorIdOrName}/source?tab=input`,
    });
  } catch (error) {
    console.error("Error fetching actor schema:", error);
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
          "Failed to fetch actor schema",
      },
      { status: 500 }
    );
  }
}
