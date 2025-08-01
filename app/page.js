"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const [apiKey, setApiKey] = useState("");
  const [actors, setActors] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState(null);
  const [error, setError] = useState(null);
  const router = useRouter();

  const loadActors = async (key) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/actors", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ apiKey: key }),
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem("apifyApiKey", key);
        setActors(data.data?.items || []);
        setStatus({
          type: "success",
          message: `✅ Connected Successfully! Found ${
            data.data?.items ? data.data.items.length : 0
          } actors in your account.`,
        });
      } else {
        setError(data.error || "Failed to load actors");
        setStatus({
          type: "error",
          message: `Authentication failed: ${data.error || "Unknown error"}`,
        });
      }
    } catch (error) {
      setError(`Failed to load actors: ${error.message}`);
      setStatus({
        type: "error",
        message: `Authentication failed: ${error.message}`,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const authenticate = async () => {
    if (!apiKey.trim()) {
      alert("Please enter your Apify API key");
      return;
    }

    await loadActors(apiKey.trim());
  };

  const selectActor = (actor) => {
    localStorage.setItem("selectedActorId", actor.id);
    localStorage.setItem(
      "selectedActorName",
      actor.name || `Actor ${actor.id}`
    );
    router.push("/configure");
  };

  return (
    <div className="container">
      <header>
        <h1>🤖 Apify Actor Manager</h1>
        <p>Execute your Apify actors with ease</p>
      </header>

      <nav className="nav-menu">
        <div className="nav-item active">🔑 Authentication</div>
        <div className="nav-item">⚙️ Configure</div>
        <div className="nav-item">📊 Results</div>
      </nav>

      <main>
        <section className="card">
          <h2>🔑 Authentication</h2>
          <div className="form-group">
            <label htmlFor="api-key">Apify API Key:</label>
            <input
              type="password"
              id="api-key"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Enter your Apify API key"
              onKeyDown={(e) => e.key === "Enter" && authenticate()}
            />
            <button
              onClick={authenticate}
              className="btn btn-primary"
              disabled={isLoading}
            >
              {isLoading ? "⏳ Connecting..." : "Connect"}
            </button>
          </div>
          <div className="help-text">
            <p>
              💡 Don't have an API key?
              <a
                href="https://console.apify.com/account/integrations"
                target="_blank"
                rel="noopener noreferrer"
              >
                Get one here
              </a>
            </p>
          </div>
        </section>

        {status && (
          <section className="card">
            <h2>
              {status.type === "success" ? "✅ Connection Status" : "❌ Error"}
            </h2>
            <div
              className={
                status.type === "success" ? "success-message" : "error-message"
              }
            >
              <strong>{status.message}</strong>
            </div>
          </section>
        )}

        {actors.length > 0 && (
          <section className="card">
            <h2>🎭 Your Actors</h2>
            <div>
              {actors.map((actor) => (
                <div
                  key={actor.id}
                  className="actor-item"
                  onClick={() => selectActor(actor)}
                >
                  <h4>{actor.name || `Actor ${actor.id}`}</h4>
                  <p>{actor.description || "No description available"}</p>
                </div>
              ))}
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
              <p>Processing...</p>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
