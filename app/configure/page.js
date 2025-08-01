"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Configure() {
  const [apiKey, setApiKey] = useState("");
  const [selectedActorId, setSelectedActorId] = useState("");
  const [selectedActorName, setSelectedActorName] = useState("");
  const [schema, setSchema] = useState(null);
  const [formData, setFormData] = useState({});
  const [rawJsonInput, setRawJsonInput] = useState(""); // Added for raw JSON input
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const router = useRouter();

  useEffect(() => {
    // Load stored API key and selected actor
    const storedApiKey = localStorage.getItem("apifyApiKey");
    const storedActorId = localStorage.getItem("selectedActorId");
    const storedActorName = localStorage.getItem("selectedActorName");

    console.log("Configure page loaded:", { storedActorId, storedActorName });

    if (storedApiKey) {
      setApiKey(storedApiKey);
    }
    if (storedActorId) {
      setSelectedActorId(storedActorId);
      setSelectedActorName(storedActorName || `Actor ${storedActorId}`);
      loadActorSchema(storedActorId, storedApiKey);
    }
  }, []);

  const loadActorSchema = async (actorId, apiKey) => {
    if (!actorId) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/actor-schema", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          apiKey: apiKey || localStorage.getItem("apifyApiKey"),
          actorId: actorId,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setSchema(data);
        localStorage.setItem("selectedActorId", actorId);

        // Pre-fill form data with default values from schema
        if (data.schema) {
          const defaultFormData = {};
          const properties = data.schema.properties || {};

          Object.keys(properties).forEach((fieldName) => {
            const field = properties[fieldName];
            if (field.prefill) {
              defaultFormData[fieldName] = field.prefill;
            }
          });

          setFormData(defaultFormData);
        }
      } else {
        setError(data.error || "Failed to load schema");
      }
    } catch (error) {
      setError(`Failed to load schema: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFormChange = (fieldName, value) => {
    setFormData((prev) => ({
      ...prev,
      [fieldName]: value,
    }));
  };

  const executeActor = async () => {
    const apiKey = localStorage.getItem("apifyApiKey");
    const selectedActorId = localStorage.getItem("selectedActorId");

    console.log("Executing actor:", {
      selectedActorId,
      formData,
      rawJsonInput,
    });

    if (!apiKey || !selectedActorId) {
      setError(
        "Missing API key or selected actor. Please go back and select an actor."
      );
      return;
    }

    // Determine which input to use
    let inputData = {};

    if (schema && schema.schema) {
      // Use form data from schema
      inputData = formData;
    } else if (rawJsonInput.trim()) {
      // Use raw JSON input
      try {
        inputData = JSON.parse(rawJsonInput.trim());
      } catch (jsonError) {
        setError("Invalid JSON format. Please check your JSON input.");
        return;
      }
    }

    setIsLoading(true);
    setError(null);

    try {
      // Store form data
      localStorage.setItem("formData", JSON.stringify(inputData));

      const response = await fetch("/api/execute-actor", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          apiKey,
          actorId: selectedActorId,
          input: inputData,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        if (data.status === "success") {
          // Store results in localStorage
          localStorage.setItem(
            "executionResults",
            JSON.stringify(data.results)
          );
          router.push("/results");
        } else {
          setError(data.error || "Actor execution failed");
        }
      } else {
        setError(data.error || "Execution failed");
      }
    } catch (error) {
      setError(`Execution failed: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const renderSchemaForm = () => {
    const jsonExample = '{"url": "https://example.com", "limit": 10}';

    if (!schema || !schema.schema) {
      if (schema?.note) {
        return (
          <div className="schema-form-container">
            <div className="schema-note">
              <p>{schema.note}</p>
              {schema.checkSchemaHere && (
                <a
                  href={schema.checkSchemaHere}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  🔗 Check schema here
                </a>
              )}
            </div>

            <div className="schema-header">
              <h3>📝 Manual JSON Configuration</h3>
              <p>
                Since no schema is defined for this actor, you can provide input
                parameters as JSON. Check the schema link above for the expected
                format.
              </p>
            </div>

            <div className="schema-field">
              <label htmlFor="raw-json-input">
                JSON Input Parameters
                <span className="field-required">*</span>
              </label>
              <div className="field-description">
                💡 Enter the input parameters as JSON. Example: {jsonExample}
              </div>
              <textarea
                id="raw-json-input"
                value={rawJsonInput}
                onChange={(e) => setRawJsonInput(e.target.value)}
                placeholder={jsonExample}
                rows={8}
                className="json-textarea"
                required
              />
            </div>
          </div>
        );
      }
      return (
        <div className="schema-form-container">
          <div className="schema-note">
            <p>No schema available for this actor.</p>
          </div>

          <div className="schema-header">
            <h3>📝 Manual JSON Configuration</h3>
            <p>You can provide input parameters as JSON for this actor.</p>
          </div>

          <div className="schema-field">
            <label htmlFor="raw-json-input">JSON Input Parameters</label>
            <div className="field-description">
              💡 Enter the input parameters as JSON. Example: {jsonExample}
            </div>
            <textarea
              id="raw-json-input"
              value={rawJsonInput}
              onChange={(e) => setRawJsonInput(e.target.value)}
              placeholder={jsonExample}
              rows={8}
              className="json-textarea"
            />
          </div>
        </div>
      );
    }

    const inputSchema = schema.schema;
    const properties = inputSchema.properties || {};
    const required = inputSchema.required || [];

    if (Object.keys(properties).length === 0) {
      return (
        <div className="schema-form-container">
          <div className="schema-note">
            <p>This actor doesn't require any input parameters.</p>
          </div>

          <div className="schema-header">
            <h3>📝 Manual JSON Configuration (Optional)</h3>
            <p>
              You can still provide additional parameters as JSON if needed.
            </p>
          </div>

          <div className="schema-field">
            <label htmlFor="raw-json-input">
              Additional JSON Parameters (Optional)
            </label>
            <div className="field-description">
              💡 Enter any additional parameters as JSON. This is optional.
            </div>
            <textarea
              id="raw-json-input"
              value={rawJsonInput}
              onChange={(e) => setRawJsonInput(e.target.value)}
              placeholder='{"customParam": "value"}'
              rows={6}
              className="json-textarea"
            />
          </div>
        </div>
      );
    }

    return (
      <div className="schema-form-container">
        <div className="schema-header">
          <h3>📋 Configuration Parameters</h3>
          <p>
            Configure the input parameters for your actor. Required fields are
            marked with an asterisk (*).
          </p>
          <div className="info-message">
            <p>
              💡 <strong>Note:</strong> If your actor uses a{" "}
              <code>resultsLimit</code> parameter, it must be 10 or less to
              avoid execution errors.
            </p>
          </div>
        </div>

        {Object.keys(properties).map((fieldName) => {
          const field = properties[fieldName];
          const isRequired = required.includes(fieldName);
          const fieldType = field.type || "string";

          let inputElement;
          if (fieldType === "boolean") {
            inputElement = (
              <select
                value={formData[fieldName] || ""}
                onChange={(e) => handleFormChange(fieldName, e.target.value)}
                required={isRequired}
                data-field-type="boolean"
              >
                <option value="">Select...</option>
                <option value="true">✅ True</option>
                <option value="false">❌ False</option>
              </select>
            );
          } else if (fieldType === "integer" || fieldType === "number") {
            inputElement = (
              <input
                type="number"
                value={formData[fieldName] || ""}
                onChange={(e) => handleFormChange(fieldName, e.target.value)}
                placeholder={field.description || fieldName}
                required={isRequired}
              />
            );
          } else if (field.enum) {
            inputElement = (
              <select
                value={formData[fieldName] || ""}
                onChange={(e) => handleFormChange(fieldName, e.target.value)}
                required={isRequired}
                data-field-type="enum"
              >
                <option value="">Select an option...</option>
                {field.enum.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            );
          } else {
            inputElement = (
              <input
                type="text"
                value={formData[fieldName] || ""}
                onChange={(e) => handleFormChange(fieldName, e.target.value)}
                placeholder={field.description || fieldName}
                required={isRequired}
              />
            );
          }

          return (
            <div
              key={fieldName}
              className={`schema-field ${isRequired ? "required" : ""}`}
            >
              <label htmlFor={fieldName}>
                {field.title || fieldName}
                {isRequired && <span className="field-required">*</span>}
              </label>
              {field.description && (
                <div className="field-description">💡 {field.description}</div>
              )}
              {inputElement}
            </div>
          );
        })}

        {/* Additional JSON input for schema-based forms */}
        <div className="schema-field">
          <label htmlFor="raw-json-input">
            Additional JSON Parameters (Optional)
          </label>
          <div className="field-description">
            💡 You can add additional parameters as JSON that are not defined in
            the schema.
          </div>
          <textarea
            id="raw-json-input"
            value={rawJsonInput}
            onChange={(e) => setRawJsonInput(e.target.value)}
            placeholder='{"customParam": "value"}'
            rows={4}
            className="json-textarea"
          />
        </div>
      </div>
    );
  };

  const hasRequiredFields = () => {
    if (!schema || !schema.schema) return false;
    const inputSchema = schema.schema;
    const required = inputSchema.required || [];
    return required.length > 0;
  };

  const isFormValid = () => {
    if (!schema || !schema.schema) return true;
    const inputSchema = schema.schema;
    const required = inputSchema.required || [];

    return required.every(
      (field) => formData[field] && formData[field].trim() !== ""
    );
  };

  return (
    <div className="container">
      <header>
        <h1>🤖 Apify Actor Manager</h1>
        <p>Execute your Apify actors with ease</p>
      </header>

      <nav className="nav-menu">
        <div className="nav-item">🔑 Authentication</div>
        <div className="nav-item active">⚙️ Configure</div>
        <div className="nav-item">📊 Results</div>
      </nav>

      <main>
        {selectedActorId ? (
          <section className="card">
            <h2>⚙️ Configure Actor</h2>
            <div>
              <h3>{selectedActorName}</h3>
              <p>
                <strong>Actor ID:</strong> {selectedActorId}
              </p>
            </div>
          </section>
        ) : (
          <section className="card">
            <h2>🎭 Select Actor</h2>
            <div className="error-message">
              <strong>❌ No actor selected</strong>
              <br />
              Please go back to the home page and select an actor to configure.
            </div>
            <div className="form-group">
              <button
                onClick={() => router.push("/")}
                className="btn btn-primary"
              >
                🏠 Go to Home
              </button>
            </div>
          </section>
        )}

        {schema && (
          <section className="card">
            <h2>⚙️ Actor Configuration</h2>
            <div>{renderSchemaForm()}</div>
            <div className="form-group">
              <button
                onClick={executeActor}
                className="btn btn-success"
                disabled={isLoading || (hasRequiredFields() && !isFormValid())}
              >
                {isLoading ? "⏳ Executing..." : "🚀 Execute Actor"}
              </button>
            </div>
          </section>
        )}

        {error && (
          <section className="card">
            <div className="error-message">
              <strong>❌ Error:</strong> {error}
            </div>
          </section>
        )}

        {isLoading && (
          <section className="card">
            <div className="loading">
              <div className="spinner"></div>
              <p>Executing actor... This may take a few minutes.</p>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
