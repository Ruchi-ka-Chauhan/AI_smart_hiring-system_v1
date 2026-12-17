
import { useState, useEffect } from "react";
import "./App.css";

const API_URL = "http://localhost:5000";


const statCardStyle = {
  background: "#ffffff",
  padding: "20px",
  borderRadius: "14px",
  border: "1px solid #e8e6f0",
  boxShadow: "0 4px 14px rgba(31, 25, 66, 0.07)",
};

const statLabelStyle = {
  margin: "0 0 8px",
  color: "#64748b",
  fontSize: "14px",
  fontWeight: 600,
};

const statValueStyle = {
  margin: 0,
  color: "#5b45c6",
  fontSize: "28px",
  fontWeight: 700,
};

function App() {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user")) || null;
    } catch {
      return null;
    }
  });
  const [page, setPage] = useState(user ? "dashboard" : "home");
  const [activeDashboardSection, setActiveDashboardSection] = useState("overview");

  const navigateDashboard = (sectionId) => {
    // Sidebar navigation switches the visible section without scrolling the page.
    setActiveDashboardSection(sectionId);
  };

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: ""
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const [jobs, setJobs] = useState([]);

  // Recruiter: New Job Form
  const [newJob, setNewJob] = useState({
    title: "",
    company: "",
    location: "",
    salary: "",
    description: "",
    requiredSkills: "",
    experience: ""
  });

  const [jobMessage, setJobMessage] = useState("");
  const [jobLoading, setJobLoading] = useState(false);
  const [jobsLoading, setJobsLoading] = useState(false);
  const [jobsError, setJobsError] = useState("");

  const [selectedJob, setSelectedJob] = useState(null);
  const [resumeFile, setResumeFile] = useState(null);
  const [applicationMessage, setApplicationMessage] = useState("");
  const [applicationLoading, setApplicationLoading] = useState(false);
  const [applicationMessageType, setApplicationMessageType] = useState("");

  // Recruiter dashboard states
  const [applications, setApplications] = useState([]);
  const [applicationsLoading, setApplicationsLoading] = useState(false);
  const [applicationsError, setApplicationsError] = useState("");
  const [applicationSearch, setApplicationSearch] = useState("");
  const [applicationStatusFilter, setApplicationStatusFilter] = useState("All");
  const [applicationsRefresh, setApplicationsRefresh] = useState(0);

  // Candidate dashboard states
  const [myApplications, setMyApplications] = useState([]);
  const [myApplicationsLoading, setMyApplicationsLoading] = useState(false);
  const [myApplicationsError, setMyApplicationsError] = useState("");

  // Fetch available jobs when candidate dashboard opens
  useEffect(() => {
    if (page !== "dashboard" || user?.role !== "candidate") {
      return;
    }

    const fetchJobs = async () => {
      setJobsLoading(true);
      setJobsError("");

      try {
        const response = await fetch(`${API_URL}/jobs`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch jobs");
        }

        setJobs(data.jobs || []);

      } catch (error) {
        setJobsError(error.message || "Something went wrong");

      } finally {
        setJobsLoading(false);
      }
    };

    fetchJobs();

  }, [page, user]);

  // Fetch candidate's applications
  useEffect(() => {
    if (page !== "dashboard" || user?.role !== "candidate") {
      return;
    }

    const fetchMyApplications = async () => {
      setMyApplicationsLoading(true);
      setMyApplicationsError("");

      try {
        const token = localStorage.getItem("token");

        const response = await fetch(`${API_URL}/applications/my`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch applications");
        }

        setMyApplications(data.applications || []);

      } catch (error) {
        setMyApplicationsError(error.message);

      } finally {
        setMyApplicationsLoading(false);
      }
    };

    fetchMyApplications();

  }, [page, user]);

  // Fetch applications when recruiter dashboard opens
  useEffect(() => {
    if (page !== "dashboard" || user?.role !== "recruiter") {
      return;
    }

    const fetchApplications = async () => {
      setApplicationsLoading(true);
      setApplicationsError("");

      try {
        const token = localStorage.getItem("token");

        const response = await fetch(`${API_URL}/applications`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch applications");
        }

        setApplications(data.applications || []);

      } catch (error) {
        setApplicationsError(error.message || "Something went wrong");

      } finally {
        setApplicationsLoading(false);
      }
    };

    fetchApplications();

  }, [page, user, applicationsRefresh]);

  // Handle form input changes
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // Candidate registration
  const handleRegister = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          password: form.password
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      setSuccess(data.message);

      setForm({
        name: "",
        email: form.email,
        password: ""
      });

      setPage("login");

    } catch (err) {
      setError(err.message || "Registration failed");

    } finally {
      setLoading(false);
    }
  };

  // User login
  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email: form.email,
          password: form.password
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      // Save login information
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      setUser(data.user);
      setPage("dashboard");

      setForm({
        name: "",
        email: "",
        password: ""
      });

    } catch (err) {
      setError(err.message || "Login failed");

    } finally {
      setLoading(false);
    }
  };

  // Handle new job form input changes
  const handleJobChange = (e) => {
    setNewJob({
      ...newJob,
      [e.target.name]: e.target.value
    });
  };

  // Create a new job
  const handleCreateJob = async (e) => {
    e.preventDefault();

    setJobMessage("");
    setJobLoading(true);

    try {
      const token = localStorage.getItem("token");

      const jobData = {
        ...newJob,
        requiredSkills: newJob.requiredSkills
          .split(",")
          .map(skill => skill.trim())
          .filter(skill => skill !== "")
      };

      const response = await fetch(`${API_URL}/jobs`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(jobData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to create job");
      }

      setJobMessage("Job posted successfully!");

      setNewJob({
        title: "",
        company: "",
        location: "",
        salary: "",
        description: "",
        requiredSkills: "",
        experience: ""
      });

    } catch (error) {
      setJobMessage(error.message || "Something went wrong");

    } finally {
      setJobLoading(false);
    }
  };

  // Candidate applies for a job
  const handleApply = async (e) => {
    e.preventDefault();

    if (!selectedJob || !resumeFile) {
      setApplicationMessage("Please select a PDF resume.");
      setApplicationMessageType("error");
      return;
    }

    setApplicationMessage("");
    setApplicationMessageType("");
    setApplicationLoading(true);

    try {
      const token = localStorage.getItem("token");

      const formData = new FormData();

      formData.append("jobId", selectedJob._id);
      formData.append("resume", resumeFile);

      const response = await fetch(`${API_URL}/applications`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: formData
      });

      const data = await response.json();

      if (!response.ok) {
        console.error("Application upload error:", data);

        throw new Error(
          data.error || data.message || "Application failed"
        );
      }

      setApplicationMessage(data.message || "Application submitted successfully!");
      setApplicationMessageType("success");
      setResumeFile(null);

      // Refresh My Applications after successful submission
      const applicationsResponse = await fetch(`${API_URL}/applications/my`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const applicationsData = await applicationsResponse.json();

      if (applicationsResponse.ok) {
        setMyApplications(applicationsData.applications || []);
      }

    } catch (error) {
      setApplicationMessage(error.message || "Something went wrong");
      setApplicationMessageType("error");

    } finally {
      setApplicationLoading(false);
    }
  };

  // Recruiter downloads candidate resume
  const handleDownloadResume = async (applicationId) => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `${API_URL}/applications/${applicationId}/resume`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || "Resume download failed");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = "candidate-resume.pdf";

      document.body.appendChild(link);
      link.click();

      link.remove();
      window.URL.revokeObjectURL(url);

    } catch (error) {
      alert(error.message);
    }
  };

  // Recruiter updates application status
  const handleStatusChange = async (applicationId, newStatus) => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `${API_URL}/applications/${applicationId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            status: newStatus
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update status");
      }

      setApplications((prevApplications) =>
        prevApplications.map((application) =>
          application._id === applicationId
            ? { ...application, status: newStatus }
            : application
        )
      );

      alert("Application status updated successfully!");

    } catch (error) {
      alert(error.message);
    }
  };

  // Recruiter application search and status filtering
  const filteredApplications = applications.filter((application) => {
    const query = applicationSearch.trim().toLowerCase();
    const candidateName = application.candidateId?.name || "";
    const candidateEmail = application.candidateId?.email || "";
    const jobTitle = application.jobId?.title || "";
    const matchesSearch =
      !query ||
      candidateName.toLowerCase().includes(query) ||
      candidateEmail.toLowerCase().includes(query) ||
      jobTitle.toLowerCase().includes(query);

    const matchesStatus =
      applicationStatusFilter === "All" ||
      application.status === applicationStatusFilter;

    return matchesSearch && matchesStatus;
  });

  const refreshApplications = () => {
    setApplicationsRefresh((value) => value + 1);
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setUser(null);
    setPage("home");
    setError("");
    setSuccess("");
  };

  // Landing page
  if (page === "home") {
    return (
      <div className="app landing-page">
        <nav className="navbar landing-navbar">
          <h2>HireTech <span>AI</span></h2>
          <div className="nav-links landing-nav-links">
            <a href="#home">Home</a>
            <a href="#features">Features</a>
            <a href="#how-it-works">How it works</a>
            <button
              className="login-btn"
              onClick={() => {
                setError("");
                setSuccess("");
                setPage("login");
              }}
            >Login</button>
          </div>
        </nav>

        <main>
          <section className="landing-hero" id="home">
            <div className="landing-hero-content">
              <span className="landing-eyebrow">AI-POWERED RECRUITMENT PLATFORM</span>
              <h1>Hire smarter.<br /><span>Build better teams.</span></h1>
              <p className="landing-hero-copy">
                Find the right talent faster with AI-powered resume screening,
                skill matching and a simpler hiring workflow.
              </p>
              <div className="landing-hero-actions">
                <button className="landing-primary-btn" onClick={() => {
                  setError("");
                  setSuccess("");
                  setPage("register");
                }}>Get Started <span aria-hidden="true">→</span></button>
                <button className="landing-secondary-btn" onClick={() => setPage("login")}>
                  Explore Jobs
                </button>
              </div>
              <div className="landing-trust-note">
                <span className="landing-trust-dot" /> Smarter screening. Better hiring decisions.
              </div>
            </div>

            <div className="landing-visual" aria-label="Illustration of an AI candidate evaluation dashboard">
              <div className="landing-orbit landing-orbit-one" />
              <div className="landing-orbit landing-orbit-two" />
              <div className="landing-dashboard-card">
                <div className="landing-visual-topline">
                  <div><span className="landing-window-dot" /><span className="landing-window-dot" /><span className="landing-window-dot" /></div>
                  <span>AI TALENT OVERVIEW</span>
                </div>
                <div className="landing-visual-heading">
                  <div><small>Candidate match</small><h3>Candidate insights</h3></div>
                  <span className="landing-live-pill">● LIVE</span>
                </div>
                <div className="landing-match-panel">
                  <div className="landing-avatar">JD</div>
                  <div className="landing-candidate-info"><strong>Jane Doe</strong><small>AI / Software Engineer</small></div>
                  <div className="landing-match-score"><strong>92%</strong><small>Match</small></div>
                </div>
                <div className="landing-score-label"><span>Skills alignment</span><strong>92/100</strong></div>
                <div className="landing-score-track"><span /></div>
                <div className="landing-skill-chips"><span>Python</span><span>Machine Learning</span><span>APIs</span></div>
                <div className="landing-insight"><span>✓</span><div><strong>Strong candidate match</strong><small>AI evaluation completed successfully</small></div></div>
              </div>
              <div className="landing-floating-card"><span className="landing-floating-icon">✦</span><div><strong>AI Resume Screening</strong><small>Save time reviewing resumes</small></div></div>
              <div className="landing-visual-glow" />
            </div>
          </section>

          <section className="landing-features" id="features">
            <div className="landing-section-heading">
              <span className="landing-eyebrow">WHY HIRETECH AI</span>
              <h2>Everything you need to hire <span>with confidence</span></h2>
              <p>Bring clarity and speed to every step of your recruitment process.</p>
            </div>
            <div className="landing-feature-grid">
              <article className="landing-feature-card">
                <div className="landing-feature-icon">✦</div>
                <h3>AI Resume Screening</h3>
                <p>Analyze resumes and get an easy-to-understand candidate score with useful feedback.</p>
              </article>
              <article className="landing-feature-card">
                <div className="landing-feature-icon">◎</div>
                <h3>Smart Skill Matching</h3>
                <p>See matched and missing skills to understand how candidates fit each role.</p>
              </article>
              <article className="landing-feature-card">
                <div className="landing-feature-icon">↗</div>
                <h3>Simplified Hiring</h3>
                <p>Manage applications, update candidate status and keep the hiring process organized.</p>
              </article>
            </div>
          </section>

          <section className="landing-how" id="how-it-works">
            <div className="landing-section-heading">
              <span className="landing-eyebrow">HOW IT WORKS</span>
              <h2>Three steps to a <span>better hire</span></h2>
            </div>
            <div className="landing-steps-grid">
              <article className="landing-step"><span>01</span><h3>Create a job</h3><p>Recruiters add role details and the skills they need.</p></article>
              <article className="landing-step"><span>02</span><h3>Evaluate talent</h3><p>Candidates apply and AI reviews their resume against the role.</p></article>
              <article className="landing-step"><span>03</span><h3>Make decisions</h3><p>Review insights, manage application status and move forward.</p></article>
            </div>
            <div className="landing-bottom-cta">
              <div><h2>Ready to make hiring simpler?</h2><p>Get started with HireTech AI today.</p></div>
              <button className="landing-primary-btn" onClick={() => {
                setError("");
                setSuccess("");
                setPage("register");
              }}>Create your account <span aria-hidden="true">→</span></button>
            </div>
          </section>
        </main>

        <footer className="landing-footer">
          <h2>HireTech <span>AI</span></h2>
          <p>Smarter hiring starts here.</p>
          <span>© {new Date().getFullYear()} HireTech AI. All rights reserved.</span>
        </footer>
      </div>
    );
  }

  // Registration and Login pages
  if (page === "login" || page === "register") {
    const isRegister = page === "register";

    return (
      <div className="auth-page">
        <div className="auth-card">

          <button
            className="back-btn"
            onClick={() => {
              setPage("home");
              setError("");
              setSuccess("");
            }}
          >
            ← Back to Home
          </button>

          <h2>{isRegister ? "Create Account" : "Welcome Back"}</h2>

          <p className="auth-subtitle">
            {isRegister
              ? "Join HireTech AI and explore new opportunities."
              : "Login to continue to your HireTech AI account."}
          </p>

          <form
            onSubmit={isRegister ? handleRegister : handleLogin}
            className="auth-form"
          >
            {isRegister && (
              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  name="name"
                  placeholder="Enter your full name"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </div>
            )}

            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                name="email"
                placeholder="Enter your email"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                name="password"
                placeholder="Enter your password"
                value={form.password}
                onChange={handleChange}
                required
              />
            </div>

            {error && (
              <p className="error-message">{error}</p>
            )}

            {success && (
              <p className="success-message">{success}</p>
            )}

            <button
              type="submit"
              className="auth-submit-btn"
              disabled={loading}
            >
              {loading
                ? "Please wait..."
                : isRegister
                  ? "Register"
                  : "Login"}
            </button>
          </form>

          <p className="auth-switch">
            {isRegister
              ? "Already have an account?"
              : "Don't have an account?"}

            <button
              onClick={() => {
                setPage(isRegister ? "login" : "register");
                setError("");
                setSuccess("");
              }}
            >
              {isRegister ? "Login" : "Register"}
            </button>
          </p>

          {isRegister && (
            <p className="registration-note">
              Public registration is currently available for candidates.
            </p>
          )}

        </div>
      </div>
    );
  }

  // Dashboard
  if (page === "dashboard") {
    return (
      <div className="dashboard-page dashboard-shell">
        <aside className="dashboard-sidebar">
          <div className="sidebar-brand">HireTech <span>AI</span></div>
          <div className="sidebar-search">⌕ <span>Quick navigation</span></div>
          <p className="sidebar-caption">WORKSPACE</p>
          <button className={activeDashboardSection === "overview" ? "sidebar-link active" : "sidebar-link"} onClick={() => navigateDashboard("overview")}>⌂ <span>Dashboard</span></button>
          {user?.role === "candidate" ? (
            <>
              <button className={activeDashboardSection === "my-applications" ? "sidebar-link active" : "sidebar-link"} onClick={() => navigateDashboard("my-applications")}>▤ <span>My Applications</span></button>
              <button className={activeDashboardSection === "available-jobs" ? "sidebar-link active" : "sidebar-link"} onClick={() => navigateDashboard("available-jobs")}>⌕ <span>Available Jobs</span></button>
            </>
          ) : (
            <>
              <button className={activeDashboardSection === "post-job" ? "sidebar-link active" : "sidebar-link"} onClick={() => navigateDashboard("post-job")}>＋ <span>Post a Job</span></button>
              <button className={activeDashboardSection === "applications" ? "sidebar-link active" : "sidebar-link"} onClick={() => navigateDashboard("applications")}>▤ <span>Applications</span></button>
              <button className="sidebar-link" onClick={() => navigateDashboard("applications")}>♙ <span>Candidates</span></button>
            </>
          )}
          <p className="sidebar-caption sidebar-bottom-caption">ACCOUNT</p>
          <button className={activeDashboardSection === "account" ? "sidebar-link active" : "sidebar-link"} onClick={() => navigateDashboard("account")}>◎ <span>My Account</span></button>
          <button className="sidebar-link sidebar-logout" onClick={handleLogout}>↪ <span>Logout</span></button>
        </aside>

        <main className="dashboard-main">
          <nav className="navbar dashboard-topbar">
            <div><span className="topbar-eyebrow">{user?.role === "recruiter" ? "RECRUITER WORKSPACE" : "CANDIDATE WORKSPACE"}</span><h2>Welcome back, {user?.name} 👋</h2></div>
            <div className="topbar-user"><span>{user?.name}</span></div>
          </nav>

        <div className="dashboard-content" id="overview">
          {activeDashboardSection === "overview" && <>
            <h1>{user?.role === "recruiter" ? "Recruitment Overview" : "Your Career Dashboard"}</h1>
            <p>You are logged in successfully.</p>
          </>}

          {/* Dashboard Statistics */}
          {user?.role === "recruiter" && (
            <div
              style={{ display: activeDashboardSection === "overview" ? "grid" : "none" }}
              className="stats-grid"
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                gap: "16px",
                margin: "24px 0",
              }}
            >
              <div className="stat-card" style={statCardStyle}>
                <p style={statLabelStyle}>Total Applications</p>
                <h2 style={statValueStyle}>{applications.length}</h2>
              </div>
              <div className="stat-card" style={statCardStyle}>
                <p style={statLabelStyle}>Under Review</p>
                <h2 style={statValueStyle}>{applications.filter(a => a.status === "Under Review").length}</h2>
              </div>
              <div className="stat-card" style={statCardStyle}>
                <p style={statLabelStyle}>Shortlisted</p>
                <h2 style={statValueStyle}>{applications.filter(a => a.status === "Shortlisted").length}</h2>
              </div>
              <div className="stat-card" style={statCardStyle}>
                <p style={statLabelStyle}>Selected</p>
                <h2 style={statValueStyle}>{applications.filter(a => a.status === "Selected").length}</h2>
              </div>
            </div>
          )}

          {user?.role === "candidate" && (
            <div
              style={{ display: activeDashboardSection === "overview" ? "grid" : "none" }}
              className="stats-grid"
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                gap: "16px",
                margin: "24px 0",
              }}
            >
              <div className="stat-card" style={statCardStyle}><p style={statLabelStyle}>Total Applications</p><h2 style={statValueStyle}>{myApplications.length}</h2></div>
              <div className="stat-card" style={statCardStyle}><p style={statLabelStyle}>Under Review</p><h2 style={statValueStyle}>{myApplications.filter(a => a.status === "Under Review").length}</h2></div>
              <div className="stat-card" style={statCardStyle}><p style={statLabelStyle}>Shortlisted</p><h2 style={statValueStyle}>{myApplications.filter(a => a.status === "Shortlisted").length}</h2></div>
              <div className="stat-card" style={statCardStyle}><p style={statLabelStyle}>Selected</p><h2 style={statValueStyle}>{myApplications.filter(a => a.status === "Selected").length}</h2></div>
            </div>
          )}


          {user?.role === "recruiter" && (
            <section className="recruiter-section">
              {activeDashboardSection === "overview" && (
                <div className="recruiter-overview-intro">
                  <h2>Recruiter Dashboard</h2>
                  <p className="jobs-subtitle">
                    Manage your applicants and review candidate applications.
                  </p>
                </div>
              )}

              {/* Post a New Job */}
              <div className="post-job-section" id="post-job"
                style={{ display: activeDashboardSection === "post-job" ? "block" : "none" }}>
                <h2>Post a New Job</h2>

                <form onSubmit={handleCreateJob} className="job-form">
                  <input
                    type="text"
                    name="title"
                    placeholder="Job Title"
                    value={newJob.title}
                    onChange={handleJobChange}
                    required
                  />

                  <input
                    type="text"
                    name="company"
                    placeholder="Company Name"
                    value={newJob.company}
                    onChange={handleJobChange}
                    required
                  />

                  <input
                    type="text"
                    name="location"
                    placeholder="Job Location"
                    value={newJob.location}
                    onChange={handleJobChange}
                    required
                  />

                  <input
                    type="text"
                    name="salary"
                    placeholder="Salary (e.g. 7 LPA)"
                    value={newJob.salary}
                    onChange={handleJobChange}
                  />

                  <select
                    name="experience"
                    value={newJob.experience}
                    onChange={handleJobChange}
                    required
                  >
                    <option value="">Select Experience Required</option>
                    <option value="Fresher">Fresher</option>
                    <option value="0-1 Years">0-1 Years</option>
                    <option value="1-3 Years">1-3 Years</option>
                    <option value="3-5 Years">3-5 Years</option>
                    <option value="5+ Years">5+ Years</option>
                  </select>

                  <textarea
                    name="description"
                    placeholder="Write the job description..."
                    value={newJob.description}
                    onChange={handleJobChange}
                    required
                  />

                  <input
                    type="text"
                    name="requiredSkills"
                    placeholder="Required Skills (Python, React, MongoDB)"
                    value={newJob.requiredSkills}
                    onChange={handleJobChange}
                  />

                  <button
                    type="submit"
                    className="apply-btn"
                    disabled={jobLoading}
                  >
                    {jobLoading ? "Posting..." : "Post Job"}
                  </button>
                </form>

                {jobMessage && (
                  <p className="application-message">{jobMessage}</p>
                )}
              </div>

              {/* Received Applications */}
              <div className="recruiter-applications-section"
                style={{ display: activeDashboardSection === "applications" ? "block" : "none" }}>
              <div className="applications-heading" id="applications">
                <div>
                  <h2>Received Applications</h2>
                  <p className="jobs-subtitle">Search candidates and filter by application status.</p>
                </div>
                <button type="button" className="secondary-btn refresh-btn"
                  onClick={refreshApplications} disabled={applicationsLoading}>
                  {applicationsLoading ? "Refreshing..." : "↻ Refresh"}
                </button>
              </div>

              <div className="application-filters">
                <input
                  type="search"
                  value={applicationSearch}
                  onChange={(e) => setApplicationSearch(e.target.value)}
                  placeholder="Search candidate, email or job title..."
                  aria-label="Search applications"
                />
                <select
                  value={applicationStatusFilter}
                  onChange={(e) => setApplicationStatusFilter(e.target.value)}
                  aria-label="Filter by application status"
                >
                  <option value="All">All Statuses</option>
                  <option value="Applied">Applied</option>
                  <option value="Under Review">Under Review</option>
                  <option value="Shortlisted">Shortlisted</option>
                  <option value="Rejected">Rejected</option>
                  <option value="Selected">Selected</option>
                </select>
              </div>

              {applicationsLoading && (
                <p>Loading applications...</p>
              )}

              {applicationsError && (
                <p className="error-message">{applicationsError}</p>
              )}

              {!applicationsLoading &&
                !applicationsError &&
                applications.length === 0 && (
                  <p>No applications received yet.</p>
                )}

              {!applicationsLoading && filteredApplications.length > 0 && (
                <div className="applications-list">
                  {filteredApplications.map((application) => {
                    const evaluation = application.aiEvaluation || {};

                    const hasEvaluation =
                      evaluation.resumeScore != null ||
                      Boolean(evaluation.candidateStatus) ||
                      Boolean(evaluation.feedback) ||
                      (evaluation.matchedSkills?.length > 0) ||
                      (evaluation.missingSkills?.length > 0);

                    const score = Number(evaluation.resumeScore);

                    const validScore =
                      evaluation.resumeScore != null &&
                      Number.isFinite(score);

                    const isQualified =
                      evaluation.candidateStatus?.toLowerCase() === "qualified";

                    return (
                      <div className="application-card" key={application._id}>
                        <h3>
                          {application.candidateId?.name || "Candidate"}
                        </h3>

                        <p>
                          <strong>Email:</strong>{" "}
                          {application.candidateId?.email || "Not available"}
                        </p>

                        <p>
                          <strong>Job:</strong>{" "}
                          {application.jobId?.title || "Not available"}
                        </p>

                        <p>
                          <strong>Company:</strong>{" "}
                          {application.jobId?.company || "Not available"}
                        </p>

                        <p>
                          <strong>Location:</strong>{" "}
                          {application.jobId?.location || "Not specified"}
                        </p>

                        <p>
                          <strong>Status:</strong>{" "}
                          <span className={`status-badge status-${(application.status || "Applied").toLowerCase().replace(/\s+/g, "-")}`}>
                            {application.status}
                          </span>
                        </p>

                        {/* AI Resume Evaluation */}
                        <div className="ai-evaluation">
                          <h3>AI Resume Evaluation</h3>

                          {!hasEvaluation ? (
                            <p className="ai-pending">
                              AI evaluation is pending or unavailable for this application.
                            </p>
                          ) : (
                            <>
                              <div className="ai-score-row">
                                <div>
                                  <span className="ai-label">
                                    Resume Score
                                  </span>

                                  <h2 className="ai-score">
                                    {validScore
                                      ? `${score}/100`
                                      : "Not available"}
                                  </h2>
                                </div>

                                {evaluation.candidateStatus && (
                                  <span
                                    className={`ai-status ${
                                      isQualified
                                        ? "qualified"
                                        : "not-qualified"
                                    }`}
                                  >
                                    {evaluation.candidateStatus}
                                  </span>
                                )}
                              </div>

                              {validScore && (
                                <div className="score-progress">
                                  <div
                                    className="score-progress-fill"
                                    style={{
                                      width: `${Math.min(
                                        100,
                                        Math.max(0, score)
                                      )}%`
                                    }}
                                  />
                                </div>
                              )}

                              {/* Matched Skills */}
                              <div className="ai-skills">
                                <h4>Matched Skills</h4>

                                <div className="ai-skill-list">
                                  {evaluation.matchedSkills?.length > 0 ? (
                                    evaluation.matchedSkills.map(
                                      (skill, index) => (
                                        <span
                                          className="matched-skill"
                                          key={index}
                                        >
                                          {skill}
                                        </span>
                                      )
                                    )
                                  ) : (
                                    <p>No matched skills found.</p>
                                  )}
                                </div>
                              </div>

                              {/* Missing Skills */}
                              <div className="ai-skills">
                                <h4>Missing Skills</h4>

                                <div className="ai-skill-list">
                                  {evaluation.missingSkills?.length > 0 ? (
                                    evaluation.missingSkills.map(
                                      (skill, index) => (
                                        <span
                                          className="missing-skill"
                                          key={index}
                                        >
                                          {skill}
                                        </span>
                                      )
                                    )
                                  ) : (
                                    <p>No missing skills.</p>
                                  )}
                                </div>
                              </div>

                              {/* AI Feedback */}
                              <div className="ai-feedback">
                                <h4>AI Feedback</h4>
                                <p>
                                  {evaluation.feedback ||
                                    "No feedback available."}
                                </p>
                              </div>
                            </>
                          )}
                        </div>

                        {/* Update Application Status */}
                        <label>Update Application Status</label>

                        <select
                          value={application.status}
                          onChange={(e) =>
                            handleStatusChange(
                              application._id,
                              e.target.value
                            )
                          }
                        >
                          <option value="Applied">Applied</option>
                          <option value="Under Review">Under Review</option>
                          <option value="Shortlisted">Shortlisted</option>
                          <option value="Rejected">Rejected</option>
                          <option value="Selected">Selected</option>
                        </select>

                        {/* Download Resume */}
                        <button
                          type="button"
                          className="apply-btn"
                          onClick={() =>
                            handleDownloadResume(application._id)
                          }
                        >
                          Download Resume
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
              </div>
            </section>
          )}

          {/* Candidate Dashboard */}
          {user?.role === "candidate" && (
            <section className="jobs-section">
              {/* My Applications */}
              <div className="my-applications-section" id="my-applications" style={{ display: activeDashboardSection === "my-applications" ? "block" : "none" }}>
                <h2>My Applications</h2>

                {myApplicationsLoading && (
                  <p>Loading your applications...</p>
                )}

                {myApplicationsError && (
                  <p className="error-message">
                    {myApplicationsError}
                  </p>
                )}

                {!myApplicationsLoading &&
                  !myApplicationsError &&
                  myApplications.length === 0 && (
                    <p>You haven't applied for any jobs yet.</p>
                  )}

                {!myApplicationsLoading &&
                  myApplications.length > 0 && (
                    <div className="applications-list">
                      
                    {myApplications.map((application) => {
                      const evaluation = application.aiEvaluation || {};

                      const score = Number(evaluation.resumeScore);

                      const validScore =
                        evaluation.resumeScore != null &&
                        Number.isFinite(score);

                      const isQualified =
                        evaluation.candidateStatus?.toLowerCase() === "qualified";

                      const hasEvaluation =
                        validScore ||
                        Boolean(evaluation.candidateStatus) ||
                        Boolean(evaluation.feedback) ||
                        (evaluation.matchedSkills?.length > 0) ||
                        (evaluation.missingSkills?.length > 0);

                      return (
                        <div className="application-card" key={application._id}>
                          <h3>{application.jobId?.title || "Job"}</h3>

                          <p>
                            <strong>Company:</strong>{" "}
                            {application.jobId?.company || "Not available"}
                          </p>

                          <p>
                            <strong>Location:</strong>{" "}
                            {application.jobId?.location || "Not specified"}
                          </p>

                          <p>
                            <strong>Application Status:</strong>{" "}
                            <span className={`status-badge status-${(application.status || "Applied").toLowerCase().replace(/\s+/g, "-")}`}>
                              {application.status}
                            </span>
                          </p>

                          {/* Candidate AI Evaluation */}
                          <div className="candidate-ai-card">
                            <h3>AI Resume Evaluation</h3>

                            {!hasEvaluation ? (
                              <p className="ai-pending">
                                AI evaluation is pending or unavailable.
                              </p>
                            ) : (
                              <>
                                <div className="ai-score-row">
                                  <div>
                                    <span className="ai-label">Your Resume Score</span>
                                    <h2 className="ai-score">
                                      {validScore ? `${score}/100` : "Not available"}
                                    </h2>
                                  </div>

                                  {evaluation.candidateStatus && (
                                    <span
                                      className={`ai-status ${
                                        isQualified ? "qualified" : "not-qualified"
                                      }`}
                                    >
                                      {evaluation.candidateStatus}
                                    </span>
                                  )}
                                </div>

                                {validScore && (
                                  <div className="score-progress">
                                    <div
                                      className="score-progress-fill"
                                      style={{
                                        width: `${Math.min(100, Math.max(0, score))}%`
                                      }}
                                    />
                                  </div>
                                )}

                                <div className="ai-skills">
                                  <h4>Matched Skills</h4>
                                  <div className="ai-skill-list">
                                    {evaluation.matchedSkills?.length > 0 ? (
                                      evaluation.matchedSkills.map((skill, index) => (
                                        <span className="matched-skill" key={index}>
                                          {skill}
                                        </span>
                                      ))
                                    ) : (
                                      <p>No matched skills found.</p>
                                    )}
                                  </div>
                                </div>

                                <div className="ai-skills">
                                  <h4>Missing Skills</h4>
                                  <div className="ai-skill-list">
                                    {evaluation.missingSkills?.length > 0 ? (
                                      evaluation.missingSkills.map((skill, index) => (
                                        <span className="missing-skill" key={index}>
                                          {skill}
                                        </span>
                                      ))
                                    ) : (
                                      <p>No missing skills.</p>
                                    )}
                                  </div>
                                </div>

                                <div className="ai-feedback">
                                  <h4>AI Feedback</h4>
                                  <p>
                                    {evaluation.feedback || "No feedback available."}
                                  </p>
                                </div>
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })}

                    </div>
                  )}
              </div>

              <div id="available-jobs" style={{ display: activeDashboardSection === "available-jobs" ? "block" : "none" }}>
              {/* Available Jobs */}
              <h2 id="available-jobs">Available Jobs</h2>

              <p className="jobs-subtitle">
                Explore opportunities and find your next career move.
              </p>

              {jobsLoading && <p>Loading jobs...</p>}

              {jobsError && (
                <p className="error-message">{jobsError}</p>
              )}

              {!jobsLoading &&
                !jobsError &&
                jobs.length === 0 && (
                  <p>No jobs available currently.</p>
                )}

              <div className="jobs-grid">
                {jobs.map((job) => (
                  <div className="job-card" key={job._id}>
                    <p>
                      <strong>Experience:</strong>{" "}
                      {job.experience || "Not specified"}
                    </p>

                    <h3>{job.title}</h3>

                    <p>
                      <strong>Company:</strong> {job.company}
                    </p>

                    <p>
                      <strong>Location:</strong>{" "}
                      {job.location || "Not specified"}
                    </p>

                    <p>
                      <strong>Salary:</strong>{" "}
                      {job.salary || "Not disclosed"}
                    </p>

                    <p className="job-description">
                      {job.description}
                    </p>

                    {job.requiredSkills?.length > 0 && (
                      <div className="skills-list">
                        {job.requiredSkills.map((skill) => (
                          <span key={skill}>{skill}</span>
                        ))}
                      </div>
                    )}

                    <button
                      type="button"
                      className="apply-btn"
                      onClick={() => {
                        setSelectedJob(job);
                        setResumeFile(null);
                        setApplicationMessage("");
                        setApplicationMessageType("");
                      }}
                    >
                      Apply Now
                    </button>
                  </div>
                ))}
              </div>

              </div>

              {/* Application Modal */}
              {activeDashboardSection === "available-jobs" && selectedJob && (
                <div className="modal-overlay">
                  <div className="application-modal">
                    <button
                      type="button"
                      className="close-btn"
                      onClick={() => {
                        setSelectedJob(null);
                        setResumeFile(null);
                        setApplicationMessage("");
                        setApplicationMessageType("");
                      }}
                    >
                      ×
                    </button>

                    <h2>Apply for {selectedJob.title}</h2>
                    <p>Company: {selectedJob.company}</p>

                    <form onSubmit={handleApply}>
                      <label>Upload Your Resume (PDF)</label>

                      <input
                        type="file"
                        accept=".pdf,application/pdf"
                        onChange={(e) =>
                          setResumeFile(e.target.files[0] || null)
                        }
                        required
                      />

                      <p className="file-hint">
                        PDF format only. Maximum size: 5 MB.
                      </p>

                      {resumeFile && (
                        <p className="selected-file">
                          Selected: {resumeFile.name}
                        </p>
                      )}

                      <button
                        type="submit"
                        className="apply-btn"
                        disabled={applicationLoading}
                      >
                        {applicationLoading
                          ? "Submitting..."
                          : "Submit Application"}
                      </button>
                    </form>

                    {applicationMessage && (
                      <p
                        className={`application-message ${applicationMessageType}`}
                      >
                        {applicationMessage}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </section>
          )}

          {/* Account details remain visible at the bottom of every dashboard section. */}
          <div className="dashboard-card account-footer" id="account">
            <h2>Your Account</h2>
            <p><strong>Name:</strong> {user?.name}</p>
            <p><strong>Email:</strong> {user?.email}</p>
            <p><strong>Role:</strong> {user?.role}</p>
          </div>
        </div>
        </main>
      </div>
    );
  }

  return null;
}

export default App;
