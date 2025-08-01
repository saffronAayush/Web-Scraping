"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Results() {
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  const router = useRouter();

  useEffect(() => {
    // Load results from localStorage
    const storedResults = localStorage.getItem("executionResults");
    if (storedResults) {
      try {
        setResults(JSON.parse(storedResults));
      } catch (error) {
        setError("Failed to parse results");
      }
    } else {
      setError("No results found. Please execute an actor first.");
    }
  }, []);

  const goToHome = () => {
    router.push("/");
  };

  const goToAuth = () => {
    // Clear all stored data
    localStorage.removeItem("apifyApiKey");
    localStorage.removeItem("selectedActorId");
    localStorage.removeItem("selectedActorName");
    localStorage.removeItem("formData");
    localStorage.removeItem("executionResults");
    router.push("/");
  };

  return (
    <div className="container">
      <header>
        <h1>🤖 Apify Actor Manager</h1>
        <p>Execute your Apify actors with ease</p>
      </header>

      <nav className="nav-menu">
        <div className="nav-item">🔑 Authentication</div>
        <div className="nav-item">⚙️ Configure</div>
        <div className="nav-item active">📊 Results</div>
      </nav>

      <main>
        <section className="card">
          <h2>📊 Execution Results</h2>
          {results ? (
            <div className="results-container">
              <div className="results-header">
                <span>
                  <strong>✅ Execution Successful</strong>
                </span>
                <span className="results-status status-success">Completed</span>
              </div>
              <div className="results-content">
                <pre>{JSON.stringify(results, null, 2)}</pre>
              </div>
            </div>
          ) : error ? (
            <div className="error-message">
              <strong>❌ {error}</strong>
            </div>
          ) : (
            <div className="loading">
              <div className="spinner"></div>
              <p>Loading results...</p>
            </div>
          )}
          <div className="form-group">
            <button onClick={goToHome} className="btn btn-primary">
              🎭 Execute Another Actor
            </button>
            <button onClick={goToAuth} className="btn btn-success">
              🔑 Start Over
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
