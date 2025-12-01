"use client";

import { useState } from "react";

interface VideoEvent {
  start: number;
  end: number;
  label: string;
}

interface VideoResult {
  video_id: string;
  events: VideoEvent[];
}

interface SubmissionFile {
  videos: VideoResult[];
}

export default function Submit() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [submissionData, setSubmissionData] = useState<SubmissionFile | null>(
    null,
  );
  const [token, setToken] = useState("");
  const [teamInfo, setTeamInfo] = useState<{
    participant_id: number;
    email: string;
    token: string;
    team_name?: string;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<
    "idle" | "success" | "error"
  >("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.type !== "application/json") {
        setErrorMessage("Please select a valid JSON file");
        setSuccessMessage("");
        setSelectedFile(null);
        return;
      }
      setSelectedFile(file);
      setErrorMessage("");
      setSuccessMessage("");
      setSubmitStatus("idle");
    }
  };

  const validateSubmissionFile = (data: unknown): boolean => {
    if (typeof data !== "object" || data === null) {
      setErrorMessage("Invalid JSON format");
      setSuccessMessage("");
      return false;
    }

    const parsedData = data as Record<string, unknown>;

    if (!parsedData.videos || !Array.isArray(parsedData.videos)) {
      setErrorMessage("JSON must contain a 'videos' array");
      setSuccessMessage("");
      return false;
    }

    for (const video of parsedData.videos) {
      if (typeof video !== "object" || video === null) {
        setErrorMessage("Each video must be an object");
        setSuccessMessage("");
        return false;
      }
      const videoObj = video as Record<string, unknown>;
      if (!videoObj.video_id || typeof videoObj.video_id !== "string") {
        setErrorMessage("Each video must have a 'video_id' field");
        setSuccessMessage("");
        return false;
      }
      if (!videoObj.events || !Array.isArray(videoObj.events)) {
        setErrorMessage("Each video must have an 'events' array");
        setSuccessMessage("");
        return false;
      }
      for (const event of videoObj.events) {
        if (typeof event !== "object" || event === null) {
          setErrorMessage("Each event must be an object");
          setSuccessMessage("");
          return false;
        }
        const eventObj = event as Record<string, unknown>;
        if (
          typeof eventObj.start !== "number" ||
          typeof eventObj.end !== "number" ||
          typeof eventObj.label !== "string"
        ) {
          setErrorMessage(
            "Each event must have start, end (numbers) and label (string)",
          );
          setSuccessMessage("");
          return false;
        }
      }
    }

    return true;
  };

  const previewFile = async () => {
    if (!selectedFile) return;

    setIsLoading(true);
    try {
      const text = await selectedFile.text();
      const data = JSON.parse(text);

      if (validateSubmissionFile(data)) {
        setSubmissionData(data);
        setErrorMessage("");
        setSuccessMessage("");
      }
    } catch {
      setErrorMessage("Invalid JSON format");
      setSuccessMessage("");
      setSubmissionData(null);
    }
    setIsLoading(false);
  };

  const validateToken = async (): Promise<boolean> => {
    if (!token.trim()) {
      setErrorMessage("Team token is required");
      setSuccessMessage("");
      return false;
    }

    try {
      const response = await fetch("/api/validate-token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: token.trim() }),
      });

      if (response.ok) {
        const data = await response.json();
        setTeamInfo(data.team);
        return true;
      } else {
        const error = await response.json();
        setErrorMessage(error.error || "Invalid token");
        setSuccessMessage("");
        return false;
      }
    } catch {
      setErrorMessage("Failed to validate token");
      setSuccessMessage("");
      return false;
    }
  };

  const submitResults = async () => {
    if (!submissionData || !selectedFile || !teamInfo) {
      setErrorMessage("Please validate token and results file");
      setSuccessMessage("");
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch("/api/submit-results", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: token.trim(),
          results: submissionData,
        }),
      });

      const result = await response.json();

      if (response.ok) {
        setSubmitStatus("success");
        setErrorMessage(""); // Clear any previous errors
        setSuccessMessage(`✅ Results submitted successfully!

Team: ${teamInfo.team_name || teamInfo.email}
Submission ID: ${result.submission_id}
Score: ${result.score ? result.score.toFixed(4) : "Calculating..."}

Your submission has been recorded and will appear on the leaderboard.`);
        setSelectedFile(null);
        setSubmissionData(null);
      } else {
        throw new Error(result.error || "Submission failed");
      }
    } catch (error) {
      setSubmitStatus("error");
      setSuccessMessage(""); // Clear any previous success message
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to submit results",
      );
    }
    setIsLoading(false);
  };

  return (
    <div className="container mx-auto px-4 py-8 bg-white dark:bg-black min-h-screen">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-2xl font-bold mb-4 text-center text-black dark:text-white">
          RARE-VISION Competition Submission
        </h1>
        <p className="text-center text-gray-600 dark:text-gray-400 mb-6 text-sm">
          Submit your VCE multi-label classification results
        </p>

        <div className="grid grid-cols-2 gap-6">
          {/* Left Column - Token & Upload */}
          <div className="bg-white dark:bg-black border border-gray-300 dark:border-gray-600 rounded-lg p-4">
            {/* Token Input */}
            <div className="mb-4">
              <h2 className="text-lg font-bold mb-2 text-black dark:text-white">
                Team Token *
              </h2>
              <input
                type="text"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Enter your registration token (e.g., RARE2026_ALPHA_001)"
                className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-black text-black dark:text-white focus:outline-none focus:ring-2 focus:ring-gray-500 text-sm"
              />
              <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                Token provided after Google Form registration
              </p>

              {/* Team Info Display */}
              {teamInfo && (
                <div className="mt-3 p-3 bg-gray-50 dark:bg-gray-900 rounded-lg border border-gray-300 dark:border-gray-600">
                  <h3 className="font-semibold text-sm text-black dark:text-white mb-2">
                    Registered Team
                  </h3>
                  <p className="text-sm text-black dark:text-white font-medium">
                    {teamInfo.team_name || teamInfo.email}
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    {teamInfo.team_name && (
                      <span>Email: {teamInfo.email} • </span>
                    )}
                    ID: {teamInfo.participant_id} • Token: {teamInfo.token}
                  </p>
                </div>
              )}
            </div>

            {/* Results File Upload */}
            <div className="mb-4">
              <h2 className="text-lg font-bold mb-2 text-black dark:text-white">
                Results File (JSON) *
              </h2>
              <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-4 text-center bg-white dark:bg-black">
                <div className="mb-2">
                  <span className="text-3xl">📊</span>
                </div>
                <input
                  type="file"
                  accept=".json"
                  onChange={handleFileSelect}
                  className="mb-2"
                  id="file-upload"
                />
                <label htmlFor="file-upload" className="cursor-pointer">
                  <div className="text-gray-600 dark:text-gray-400 text-sm">
                    {selectedFile ? (
                      <span className="font-medium">{selectedFile.name}</span>
                    ) : (
                      "Choose results JSON file"
                    )}
                  </div>
                </label>
                {selectedFile && !teamInfo && (
                  <button
                    onClick={() => validateToken()}
                    disabled={isLoading || !token.trim()}
                    className="mt-2 bg-blue-600 dark:bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors disabled:opacity-50 text-sm mr-2"
                  >
                    {isLoading ? "Validating..." : "Validate Token"}
                  </button>
                )}
                {selectedFile && teamInfo && (
                  <button
                    onClick={previewFile}
                    disabled={isLoading}
                    className="mt-2 bg-black dark:bg-white text-white dark:text-black border border-gray-300 dark:border-gray-600 px-4 py-2 rounded-lg hover:bg-gray-800 dark:hover:bg-gray-200 transition-colors disabled:opacity-50 text-sm"
                  >
                    {isLoading ? "Validating..." : "Validate Format"}
                  </button>
                )}
              </div>
            </div>

            {/* Messages */}
            {errorMessage && (
              <div className="mb-4 p-3 bg-white dark:bg-black border-2 border-red-400 dark:border-red-500 rounded-lg">
                <p className="text-red-600 dark:text-red-400 text-sm whitespace-pre-line">
                  {errorMessage}
                </p>
              </div>
            )}

            {submitStatus === "success" && successMessage && (
              <div className="mb-4 p-3 bg-white dark:bg-black border-2 border-green-400 dark:border-green-500 rounded-lg">
                <p className="text-green-600 dark:text-green-400 text-sm whitespace-pre-line">
                  {successMessage}
                </p>
              </div>
            )}

            {/* Results Preview */}
            {submissionData && (
              <div className="mb-4">
                <h3 className="text-base font-bold mb-2 text-black dark:text-white">
                  Results Preview
                </h3>
                <div className="bg-white dark:bg-black border border-gray-300 dark:border-gray-600 p-3 rounded-lg">
                  <div className="mb-2 text-sm">
                    <span className="font-medium text-gray-600 dark:text-gray-400">
                      Videos:
                    </span>{" "}
                    <span className="text-black dark:text-white">
                      {submissionData.videos.length}
                    </span>
                  </div>
                  <div className="max-h-32 overflow-y-auto">
                    {submissionData.videos.slice(0, 3).map((video, index) => (
                      <div
                        key={index}
                        className="mb-2 p-2 border border-gray-200 dark:border-gray-700 rounded text-xs"
                      >
                        <div>
                          <strong>Video:</strong> {video.video_id}
                        </div>
                        <div>
                          <strong>Events:</strong> {video.events.length}
                        </div>
                        {video.events.slice(0, 2).map((event, i) => (
                          <div
                            key={i}
                            className="ml-2 text-gray-600 dark:text-gray-400"
                          >
                            {event.label}: {event.start}-{event.end}
                          </div>
                        ))}
                      </div>
                    ))}
                    {submissionData.videos.length > 3 && (
                      <p className="text-gray-600 dark:text-gray-400 text-center mt-1 text-xs">
                        ... and {submissionData.videos.length - 3} more videos
                      </p>
                    )}
                  </div>
                  <button
                    onClick={submitResults}
                    disabled={isLoading || !teamInfo}
                    className="mt-3 w-full bg-black dark:bg-white text-white dark:text-black border border-gray-300 dark:border-gray-600 px-4 py-2 rounded-lg font-bold hover:bg-gray-800 dark:hover:bg-gray-200 transition-colors disabled:opacity-50 text-sm"
                  >
                    {isLoading ? "Submitting..." : "Submit Results"}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Submission Guide */}
          <div className="bg-white dark:bg-black border border-gray-300 dark:border-gray-600 rounded-lg p-4">
            <h3 className="text-lg font-bold mb-2 text-black dark:text-white">
              Submission Format
            </h3>
            <div className="bg-black dark:bg-gray-900 text-white dark:text-gray-200 border border-gray-300 dark:border-gray-600 p-3 rounded-lg overflow-x-auto mb-4">
              <pre className="text-xs">{`{
  "videos": [
    {
      "video_id": "VID_001",
      "events": [
        {"start": 0, "end": 100, "label": "mouth"},
        {"start": 101, "end": 300, "label": "esophagus"},
        {"start": 301, "end": 800, "label": "stomach"},
        {"start": 420, "end": 450, "label": "ulcer"},
        {"start": 400, "end": 610, "label": "bleeding"}
      ]
    }
  ]
}`}</pre>
            </div>

            <h4 className="font-bold mb-1 text-black dark:text-white text-sm">
              Valid Labels:
            </h4>
            <div className="text-xs text-gray-600 dark:text-gray-400 mb-3">
              <div className="mb-2">
                <strong>Anatomical (8):</strong> mouth, esophagus, stomach,
                small intestine, colon, z-line, pylorus, ileocecal valve
              </div>
              <div>
                <strong>Pathological (9):</strong> active bleeding, angiectasia,
                blood, erosion, erythema, hematin, lymphangioectasis, polyp,
                ulcer
              </div>
            </div>

            <h4 className="font-bold mb-1 text-black dark:text-white text-sm">
              Submission Process:
            </h4>
            <div className="text-xs text-gray-600 dark:text-gray-400">
              <ol className="list-decimal list-inside space-y-1 mb-4">
                <li>Enter your registration token (from Google Form)</li>
                <li>Validate token to load team information</li>
                <li>Upload your results JSON file</li>
                <li>Validate the format</li>
                <li>Click &quot;Submit Results&quot;</li>
                <li>
                  Results are automatically scored and added to leaderboard
                </li>
              </ol>
              <div className="text-center">
                <a
                  href="/data/sample-results.json"
                  download="sample-results.json"
                  className="inline-block bg-black dark:bg-white text-white dark:text-black border border-gray-300 dark:border-gray-600 px-3 py-2 rounded-lg hover:bg-gray-800 dark:hover:bg-gray-200 transition-colors text-xs"
                >
                  📥 Download Sample
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
