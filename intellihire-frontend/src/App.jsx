import { useEffect, useState, useRef } from "react";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";
import "./App.css";
import { PageHeader } from "./components/PageHeader";
import { ResumeFeed } from "./components/ResumeFeed";
import { ResumeUploadForm } from "./components/ResumeUploadForm";
import { ResumeSummary } from "./components/ResumeSummary";
import { LoginView } from "./components/LoginView";
import { AnalyticsDashboard } from "./components/AnalyticsDashboard";
import { ResumeActionsModal } from "./components/ResumeActionsModal";
import { getResumeStatusCounts, sortResumesNewestFirst } from "./utils/resume";

const API_BASE_URL = "http://localhost:8080/api/resumes";

function App() {
  // Authentication State
  const [token, setToken] = useState(() => localStorage.getItem("token") || "");
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  // Client Navigation Tab: "pipeline" | "analytics"
  const [activeTab, setActiveTab] = useState("pipeline");

  // Single Upload State
  const [candidateName, setCandidateName] = useState("");
  const [recruiterType, setRecruiterType] = useState("Frontend");
  const [customRecruiter, setCustomRecruiter] = useState("");
  const [file, setFile] = useState(null);

  // Bulk Upload State
  const [isBulk, setIsBulk] = useState(false);
  const [files, setFiles] = useState([]);
  const [jobDescription, setJobDescription] = useState("");

  // Global Resumes Data & Filters
  const [resumes, setResumes] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterExp, setFilterExp] = useState("ALL"); // "ALL" | "0-2" | "3-5" | "6+"
  const [loading, setLoading] = useState(false);

  // Modal State for Smart AI Actions
  const [selectedResume, setSelectedResume] = useState(null);

  // Websocket reference
  const wsRef = useRef(null);

  // Configure global axios interceptor for auth header
  useEffect(() => {
    if (token) {
      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    } else {
      delete axios.defaults.headers.common["Authorization"];
    }
  }, [token]);

  // Fetch all resumes on start or token change
  async function fetchResumes() {
    if (!token) return;
    try {
      const response = await axios.get(API_BASE_URL);
      setResumes(sortResumesNewestFirst(response.data));
    } catch (error) {
      console.error("Error fetching resumes:", error);
      if (error.response?.status === 403 || error.response?.status === 401) {
        handleLogout();
      }
    }
  }

  // Handle successful login or registration
  function handleLoginSuccess(authData) {
    setToken(authData.token);
    setUser({ username: authData.username, role: authData.role });
    localStorage.setItem("token", authData.token);
    localStorage.setItem("user", JSON.stringify({ username: authData.username, role: authData.role }));
  }

  // Logout routine
  function handleLogout() {
    setToken("");
    setUser(null);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    toast.success("Logged out successfully");
  }

  // Handle Form Submission (Single or Bulk)
  async function handleSubmit(e) {
    e.preventDefault();

    if (isBulk) {
      if (!files.length) {
        toast.error("Please select one or more PDF/ZIP files for bulk queue.");
        return;
      }
    } else {
      if (!file) {
        toast.error("Please select a candidate resume PDF.");
        return;
      }
      if (!candidateName.trim()) {
        toast.error("Please enter the candidate's name.");
        return;
      }
    }

    setLoading(true);

    try {
      const formData = new FormData();
      const targetRole = recruiterType === "Custom" ? customRecruiter : recruiterType;
      formData.append("recruiterType", targetRole);
      
      if (jobDescription.trim()) {
        formData.append("jobDescription", jobDescription);
      }

      if (isBulk) {
        files.forEach((f) => formData.append("files", f));
        await axios.post(`${API_BASE_URL}/upload-bulk`, formData, {
          headers: { "Content-Type": "multipart/form-data" }
        });
        toast.success("Bulk zip/pdf uploads registered! Pipeline execution starting...");
        setFiles([]);
      } else {
        formData.append("candidateName", candidateName);
        formData.append("file", file);
        await axios.post(`${API_BASE_URL}/upload`, formData, {
          headers: { "Content-Type": "multipart/form-data" }
        });
        toast.success("Resume submitted successfully! Parsing started.");
        setCandidateName("");
        setFile(null);
      }

      // Reset common fields
      setCustomRecruiter("");
      setJobDescription("");
      fetchResumes();
    } catch (error) {
      toast.error(error.response?.data || "Pipeline launch failed.");
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  // WebSocket connection & real-time updates
  useEffect(() => {
    if (!token) return;

    function connectWebSocket() {
      const wsUrl = "ws://localhost:8080/ws-status";
      const ws = new WebSocket(wsUrl);

      ws.onopen = () => {
        console.log("WebSocket connected successfully.");
      };

      ws.onmessage = (event) => {
        try {
          const updatedResume = JSON.parse(event.data);
          console.log("WebSocket status broadcast received:", updatedResume);

          setResumes((prevResumes) => {
            const index = prevResumes.findIndex((r) => r.id === updatedResume.id);
            if (index !== -1) {
              // Replace existing entry
              const newList = [...prevResumes];
              newList[index] = updatedResume;
              return sortResumesNewestFirst(newList);
            } else {
              // Prepend new entry
              return sortResumesNewestFirst([updatedResume, ...prevResumes]);
            }
          });

          // Show notifications on major stage changes
          if (updatedResume.status === "COMPLETED") {
            toast.success(`Analysis completed for ${updatedResume.candidateName}! Fit Score: ${updatedResume.score}%`);
          } else if (updatedResume.status === "FAILED") {
            toast.error(`Analysis failed for candidate resume.`);
          }
        } catch (err) {
          console.error("Error parsing WebSocket event data:", err);
        }
      };

      ws.onclose = () => {
        console.log("WebSocket connection closed. Retrying in 5 seconds...");
        setTimeout(() => connectWebSocket(), 5000);
      };

      ws.onerror = (error) => {
        console.error("WebSocket error observed:", error);
      };

      wsRef.current = ws;
    }

    connectWebSocket();
    fetchResumes();

    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [token]);

  // Periodic poll fallback (very slow intervals to reduce loads)
  useEffect(() => {
    if (!token) return;
    const interval = setInterval(() => {
      fetchResumes();
    }, 30000);

    return () => clearInterval(interval);
  }, [token]);

  // Client-Side Searching & Filtering
  const filteredResumes = resumes.filter((r) => {
    // 1. Text Search matching candidate name, skills tags, or email
    const matchesSearch = 
      !searchTerm.trim() ||
      r.candidateName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.skills?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.recruiterType?.toLowerCase().includes(searchTerm.toLowerCase());

    // 2. Experience Filter range matching
    let matchesExp = true;
    if (filterExp !== "ALL" && r.experienceYears !== undefined) {
      const exp = Number(r.experienceYears || 0);
      if (filterExp === "0-2") matchesExp = exp <= 2;
      else if (filterExp === "3-5") matchesExp = exp >= 3 && exp <= 5;
      else if (filterExp === "6+") matchesExp = exp >= 6;
    }

    return matchesSearch && matchesExp;
  });

  const resumeCounts = getResumeStatusCounts(resumes);

  // Guard routing view if user is unauthenticated
  if (!token) {
    return (
      <div className="app-shell">
        <div className="app-shell__ambient app-shell__ambient--one" />
        <div className="app-shell__ambient app-shell__ambient--two" />
        <Toaster position="top-right" />
        <main className="app-shell__content">
          <LoginView onLoginSuccess={handleLoginSuccess} />
        </main>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <div className="app-shell__ambient app-shell__ambient--one" />
      <div className="app-shell__ambient app-shell__ambient--two" />
      <Toaster position="top-right" />

      <main className="app-shell__content">
        
        {/* Navigation Bar inside PageHeader */}
        <header className="app-header-nav">
          <div className="header-user-badge">
            <span className="user-icon">👤</span>
            <span>Welcome, <strong>{user?.username}</strong> ({user?.role?.replace("ROLE_", "")})</span>
          </div>
          <div className="header-actions">
            <button 
              onClick={() => setActiveTab("pipeline")} 
              className={`nav-tab-btn ${activeTab === "pipeline" ? "nav-tab-btn--active" : ""}`}
            >
              Pipeline Console
            </button>
            <button 
              onClick={() => setActiveTab("analytics")} 
              className={`nav-tab-btn ${activeTab === "analytics" ? "nav-tab-btn--active" : ""}`}
            >
              Analytics Dashboard
            </button>
            <button onClick={handleLogout} className="action-button action-button--secondary logout-btn">
              Sign Out
            </button>
          </div>
        </header>

        <PageHeader />

        {activeTab === "pipeline" ? (
          <>
            <ResumeUploadForm
              candidateName={candidateName}
              recruiterType={recruiterType}
              customRecruiter={customRecruiter}
              file={file}
              files={files}
              isBulk={isBulk}
              jobDescription={jobDescription}
              loading={loading}
              onCandidateNameChange={setCandidateName}
              onRecruiterTypeChange={setRecruiterType}
              onCustomRecruiterChange={setCustomRecruiter}
              onFileChange={setFile}
              onFilesChange={setFiles}
              onIsBulkToggle={setIsBulk}
              onJobDescriptionChange={setJobDescription}
              onSubmit={handleSubmit}
            />

            <ResumeSummary resumes={resumes} counts={resumeCounts} />

            {/* Filtering Control Bar */}
            <section className="panel search-filter-panel">
              <span className="panel__eyebrow">Interactive searching</span>
              <h3 className="filter-title">Filter Talent Pool</h3>
              <div className="filter-controls-row">
                <input
                  type="text"
                  placeholder="🔍 Search candidates by name, email, role, or technical skills..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="field__input filter-input-search"
                />
                <select
                  value={filterExp}
                  onChange={(e) => setFilterExp(e.target.value)}
                  className="field__input filter-select-exp"
                >
                  <option value="ALL">All Experience Ranges</option>
                  <option value="0-2">Entry Level (0 - 2 Years)</option>
                  <option value="3-5">Mid-Weight (3 - 5 Years)</option>
                  <option value="6+">Senior Lead (6+ Years)</option>
                </select>
              </div>
            </section>

            <section className="layout-stack">
              <ResumeFeed 
                resumes={filteredResumes} 
                onTriggerActions={(res) => setSelectedResume(res)}
              />
            </section>
          </>
        ) : (
          <AnalyticsDashboard resumes={resumes} />
        )}

      </main>

      {/* Trigger Modal Overlay for smart AI actions */}
      {selectedResume && (
        <ResumeActionsModal
          resume={selectedResume}
          token={token}
          onClose={() => setSelectedResume(null)}
        />
      )}
    </div>
  );
}

export default App;