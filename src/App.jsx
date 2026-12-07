
import React, { useState, useEffect, useRef } from "react";
import "./App.css";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

function App() {
  const [activePage, setActivePage] = useState("Overview");
  const [userInput, setUserInput] = useState("");
  const [chatLog, setChatLog] = useState([]);
  const [loading, setLoading] = useState(false);

  const [ec2Data, setEc2Data] = useState(null);
  const [s3Data, setS3Data] = useState(null);
  const [rdsData, setRdsData] = useState(null);
  const [vpcData, setVpcData] = useState(null);
  const [awsLoading, setAwsLoading] = useState(false);
  const [awsError, setAwsError] = useState("");

  const [activities, setActivities] = useState([
    {
      title: "InfraMind AI workspace started",
      detail: "Your dashboard is ready",
      time: "Just now",
    },
  ]);

  const chatWindowRef = useRef(null);
  const inputRef = useRef(null);

  // Add recent activity
  const addActivity = (title, detail) => {
    setActivities((previous) => [
      {
        title,
        detail,
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
      ...previous,
    ].slice(0, 8));
  };

  // Fetch live AWS resources from the FastAPI backend
  const fetchAWSData = async () => {
    setAwsLoading(true);
    setAwsError("");

    try {
      const endpoints = ["ec2", "s3", "rds", "vpc"];
      const responses = await Promise.all(
        endpoints.map((service) => fetch(`${API_BASE_URL}/aws/${service}`))
      );

      if (responses.some((response) => !response.ok)) {
        throw new Error("Unable to fetch AWS data. Check the backend connection.");
      }

      const [ec2, s3, rds, vpc] = await Promise.all(
        responses.map((response) => response.json())
      );

      const results = [ec2, s3, rds, vpc];
      const failedResult = results.find((result) => result.status !== "success");
      if (failedResult) {
        throw new Error(failedResult.message || "AWS returned an error.");
      }

      setEc2Data(ec2);
      setS3Data(s3);
      setRdsData(rds);
      setVpcData(vpc);
    } catch (error) {
      setAwsError(error.message || "Could not load AWS resources.");
    } finally {
      setAwsLoading(false);
    }
  };

  // Load AWS data when the dashboard opens or Cloud Infrastructure is selected
  useEffect(() => {
    if (activePage === "Overview" || activePage === "Cloud Infrastructure") {
      fetchAWSData();
    }
  }, [activePage]);

  // Load previous chat history
  useEffect(() => {
    try {
      const storedChatLog = localStorage.getItem("chatLog");

      if (storedChatLog) {
        setChatLog(JSON.parse(storedChatLog));
      }
    } catch (error) {
      console.error("Could not load chat history:", error);
    }
  }, []);

  // Save chat history and scroll to latest message
  useEffect(() => {
    try {
      localStorage.setItem("chatLog", JSON.stringify(chatLog));
    } catch (error) {
      console.error("Could not save chat history:", error);
    }

    if (chatWindowRef.current) {
      chatWindowRef.current.scrollTo({
        top: chatWindowRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [chatLog]);

  // Send message to InfraMind AI backend
  const handleSubmit = async (event) => {
    event.preventDefault();

    const trimmedInput = userInput.trim();

    if (!trimmedInput || loading) return;

    addActivity("Question sent to AI Assistant", trimmedInput);

    setChatLog((previous) => [
      ...previous,
      { type: "user", text: trimmedInput },
    ]);

    setUserInput("");
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/ai/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: trimmedInput,
        }),
      });

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const data = await response.json();

      if (data.status !== "success" || !data.reply) {
        throw new Error(
          data.message || "The backend returned an empty response."
        );
      }

      setChatLog((previous) => [
        ...previous,
        { type: "bot", text: data.reply },
      ]);

      addActivity("AI Assistant responded", "Received an AI-generated answer");
    } catch (error) {
      console.error("Chat error:", error);

      setChatLog((previous) => [
        ...previous,
        {
          type: "error",
          text: `Could not connect to the backend. ${error.message}`,
        },
      ]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  // Sidebar navigation
  const navigation = [
    { name: "Overview", icon: "▦" },
    { name: "AI Assistant", icon: "✦" },
    { name: "Cloud Infrastructure", icon: "☁" },
    { name: "DevOps", icon: "⚙" },
  ];

  // Suggested questions
  const askSuggestion = (question) => {
    setActivePage("AI Assistant");
    setUserInput(question);
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  return (
    <div className="App">
      <div className="dashboard-layout">

        {/* SIDEBAR */}
        <aside className="dashboard-sidebar">
          <div className="brand">
            <div className="brand-icon">I</div>
            <div>
              <h2>InfraMind</h2>
              <span>AI CLOUD PLATFORM</span>
            </div>
          </div>

          <div className="sidebar-label">WORKSPACE</div>

          <nav className="sidebar-navigation">
            {navigation.map((item) => (
              <button
                key={item.name}
                className={`nav-item ${
                  activePage === item.name ? "active" : ""
                }`}
                onClick={() => {
                  setActivePage(item.name);
                  addActivity(
                    "Opened " + item.name,
                    "Visited the " + item.name + " page"
                  );
                }}
              >
                <span className="nav-icon">{item.icon}</span>
                {item.name}
              </button>
            ))}
          </nav>

          <div className="sidebar-bottom">
            <div className="connection-card">
              <span className="status-dot"></span>
              <div>
                <strong>Backend Status</strong>
                <small>FastAPI connected</small>
              </div>
            </div>

            <p>InfraMind AI · Prototype v1.0</p>
          </div>
        </aside>

        {/* MAIN WORKSPACE */}
        <main className="dashboard-main">
          <header className="dashboard-topbar">
            <div>
              <span className="breadcrumb">WORKSPACE /</span>
              <strong>{activePage}</strong>
            </div>

            <div className="topbar-profile">
              <span className="online-indicator"></span>
              <span>Local Environment</span>
              <div className="profile-avatar">U</div>
            </div>
          </header>

          <div className="dashboard-content">

            {/* OVERVIEW PAGE */}
            {activePage === "Overview" && (
              <section>
                <div className="welcome-section">
                  <div>
                    <span className="eyebrow">YOUR CLOUD WORKSPACE</span>
                    <h1>Welcome to InfraMind AI</h1>
                    <p>
                      Your intelligent workspace for cloud infrastructure
                      and DevOps automation.
                    </p>
                  </div>

                  <button
                    className="primary-button"
                    onClick={() => setActivePage("AI Assistant")}
                  >
                    ✧ Open AI Assistant
                  </button>
                </div>

                <div className="overview-grid">
                  <div className="overview-card">
                    <div className="overview-card-icon purple">✧</div>
                    <span>AI ASSISTANT</span>
                    <h2>Ready</h2>
                    <p>Ask cloud and DevOps questions</p>
                  </div>

                  <div className="overview-card">
                    <div className="overview-card-icon blue">☁</div>
                    <span>CLOUD PLATFORM</span>
                    <h2>AWS</h2>
                    <p>Cloud integration available</p>
                  </div>

                  <div className="overview-card">
                    <div className="overview-card-icon green">⚙</div>
                    <span>DEVOPS</span>
                    <h2>In Progress</h2>
                    <p>Automation features planned</p>
                  </div>

                  <div className="overview-card">
                    <div className="overview-card-icon orange">▤</div>
                    <span>CHAT MESSAGES</span>
                    <h2>{chatLog.length}</h2>
                    <p>Messages in this chat history</p>
                  </div>
                </div>

                {/* INFRASTRUCTURE RESOURCE SUMMARY */}
                <div className="resource-section">
                  <div className="section-heading">
                    <div>
                      <h2>Infrastructure Resources</h2>
                      <p>Live resource information from your connected AWS account</p>
                    </div>
                  </div>

                  <div className="resource-grid">
                    <div className="resource-card">
                      <div className="resource-icon blue">☁</div>
                      <span>EC2 INSTANCES</span>
                      <h2>{awsLoading ? "…" : ec2Data?.total_instances ?? "—"}</h2>
                      <small>{awsError ? "Unable to load" : ec2Data ? "Live AWS resources" : "Waiting for AWS data"}</small>
                    </div>

                    <div className="resource-card">
                      <div className="resource-icon purple">▤</div>
                      <span>S3 BUCKETS</span>
                      <h2>{awsLoading ? "…" : s3Data?.total_buckets ?? "—"}</h2>
                      <small>{awsError ? "Unable to load" : s3Data ? "Live AWS resources" : "Waiting for AWS data"}</small>
                    </div>

                    <div className="resource-card">
                      <div className="resource-icon green">◈</div>
                      <span>RDS DATABASES</span>
                      <h2>{awsLoading ? "…" : rdsData?.total_databases ?? "—"}</h2>
                      <small>{awsError ? "Unable to load" : rdsData ? "Live AWS resources" : "Waiting for AWS data"}</small>
                    </div>

                    <div className="resource-card">
                      <div className="resource-icon orange">⌘</div>
                      <span>VPC NETWORKS</span>
                      <h2>{awsLoading ? "…" : vpcData?.total_vpcs ?? "—"}</h2>
                      <small>{awsError ? "Unable to load" : vpcData ? "Live AWS resources" : "Waiting for AWS data"}</small>
                    </div>
                  </div>
                </div>

                {/* QUICK ACTIONS AND PLATFORM STATUS */}
                <div className="overview-lower-grid">
                  <div className="content-card">
                    <div className="section-heading">
                      <div>
                        <h2>Quick Actions</h2>
                        <p>Choose what you want to explore</p>
                      </div>
                    </div>

                    <button
                      className="action-row"
                      onClick={() => setActivePage("AI Assistant")}
                    >
                      <span className="action-icon purple">✧</span>
                      <span>
                        <strong>Ask AI Assistant</strong>
                        <small>Get help with cloud and DevOps</small>
                      </span>
                      <span className="action-arrow">→</span>
                    </button>

                    <button
                      className="action-row"
                      onClick={() => setActivePage("Cloud Infrastructure")}
                    >
                      <span className="action-icon blue">☁</span>
                      <span>
                        <strong>Explore Infrastructure</strong>
                        <small>View cloud infrastructure features</small>
                      </span>
                      <span className="action-arrow">→</span>
                    </button>

                    <button
                      className="action-row"
                      onClick={() => setActivePage("DevOps")}
                    >
                      <span className="action-icon green">⚙</span>
                      <span>
                        <strong>Explore DevOps</strong>
                        <small>View automation features</small>
                      </span>
                      <span className="action-arrow">→</span>
                    </button>
                  </div>

                  <div className="content-card activity-card">
                    <h2>Platform Status</h2>
                    <p>Your local development environment</p>

                    <div className="status-row">
                      <span>Frontend</span>
                      <strong className="status-text">Running</strong>
                    </div>

                    <div className="status-row">
                      <span>FastAPI Backend</span>
                      <strong className="status-text">Connected</strong>
                    </div>

                    <div className="status-row">
                      <span>AI Engine</span>
                      <strong className="status-text">Groq AI Connected</strong>
                    </div>
                  </div>
                </div>

                {/* RECENT ACTIVITY */}
                <div className="content-card recent-activity-card">
                  <div className="section-heading">
                    <div>
                      <h2>Recent Activity</h2>
                      <p>Latest actions in your workspace</p>
                    </div>
                  </div>

                  <div className="activity-list">
                    {activities.map((activity, index) => (
                      <div
                        className="activity-item"
                        key={`${activity.time}-${index}`}
                      >
                        <span className="activity-marker"></span>

                        <div className="activity-copy">
                          <strong>{activity.title}</strong>
                          <small>{activity.detail}</small>
                        </div>

                        <time>{activity.time}</time>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {/* AI ASSISTANT PAGE */}
            {activePage === "AI Assistant" && (
              <section className="assistant-page">
                <div className="page-heading">
                  <span className="eyebrow">INTELLIGENT SUPPORT</span>
                  <h1>AI Assistant</h1>
                  <p>
                    Ask questions about AWS, Terraform, Docker, Jenkins
                    and DevOps.
                  </p>
                </div>

                <div className="assistant-chat-card">
                  <div className="assistant-chat-header">
                    <div className="assistant-avatar">✧</div>

                    <div>
                      <strong>InfraMind Assistant</strong>
                      <small>
                        <span className="status-dot"></span>
                        Backend connected · Groq AI
                      </small>
                    </div>
                  </div>

                  <div
                    className="chat-window"
                    ref={chatWindowRef}
                    aria-live="polite"
                  >
                    {chatLog.length === 0 && (
                      <div className="chat-welcome">
                        <div className="welcome-sparkle">✧</div>
                        <h2>How can I help you today?</h2>

                        <p>
                          Start a conversation about cloud infrastructure
                          or DevOps.
                        </p>

                        <div className="suggestion-list">
                          <button
                            onClick={() => askSuggestion("What is AWS?")}
                          >
                            What is AWS?
                          </button>

                          <button
                            onClick={() => askSuggestion("Explain Terraform")}
                          >
                            Explain Terraform
                          </button>

                          <button
                            onClick={() => askSuggestion("What is Jenkins?")}
                          >
                            What is Jenkins?
                          </button>
                        </div>
                      </div>
                    )}

                    {chatLog.map((message, index) => (
                      <div
                        key={index}
                        className={`message ${message.type}`}
                      >
                        {message.text}
                      </div>
                    ))}

                    {loading && (
                      <div className="loading-indicator">
                        Assistant is thinking...
                      </div>
                    )}
                  </div>

                  <form className="chat-form" onSubmit={handleSubmit}>
                    <input
                      ref={inputRef}
                      type="text"
                      value={userInput}
                      onChange={(event) => setUserInput(event.target.value)}
                      placeholder="Ask something about cloud or DevOps..."
                      disabled={loading}
                      aria-label="Chat message input"
                    />

                    <button
                      type="submit"
                      className="send-button"
                      disabled={loading || !userInput.trim()}
                    >
                      {loading ? "Thinking..." : "Send ↑"}
                    </button>
                  </form>

                  <p className="chat-disclaimer">
                    InfraMind AI · Powered by Groq AI
                  </p>
                </div>
              </section>
            )}

            {/* CLOUD INFRASTRUCTURE PAGE */}
            {activePage === "Cloud Infrastructure" && (
              <section>
                <div className="page-heading">
                  <span className="eyebrow">CLOUD MANAGEMENT</span>
                  <h1>Cloud Infrastructure</h1>
                  <p>
                    Explore the cloud infrastructure capabilities of
                    InfraMind AI.
                  </p>
                </div>

                <div className="feature-grid">
                  {/* AWS INTEGRATION */}
                  <div className="content-card feature-card">
                    <div className="overview-card-icon blue">☁</div>
                    <h2>AWS Integration</h2>
                    <p>Connect and manage AWS cloud resources.</p>

                    {awsLoading ? (
                      <span className="feature-status">
                        Loading AWS data...
                      </span>
                    ) : awsError ? (
                      <span className="feature-status">{awsError}</span>
                    ) : ec2Data && s3Data && rdsData && vpcData ? (
                      <div>
                        <span className="feature-status">Connected</span>

                        <p>
                          EC2 Instances: {ec2Data.total_instances}
                        </p>

                        <p>S3 Buckets: {s3Data.total_buckets}</p>
                        <p>RDS Databases: {rdsData.total_databases}</p>
                        <p>VPC Networks: {vpcData.total_vpcs}</p>

                        <div className="ec2-details">
                          <h3>EC2 Instance Details</h3>

                          {ec2Data.instances.map((instance) => (
                            <div
                              className="ec2-instance-item"
                              key={instance.instance_id}
                            >
                              <p>
                                <strong>Instance ID:</strong>{" "}
                                {instance.instance_id}
                              </p>

                              <p>
                                <strong>State:</strong>{" "}
                                <span className="ec2-running">
                                  {instance.state}
                                </span>
                              </p>

                              <p>
                                <strong>Instance Type:</strong>{" "}
                                {instance.instance_type}
                              </p>

                              <p>
                                <strong>Public IP:</strong>{" "}
                                {instance.public_ip}
                              </p>
                            </div>
                          ))}
                        </div>

                        <div className="ec2-details">
                          <h3>S3 Bucket Details</h3>
                          {s3Data.buckets?.length ? s3Data.buckets.map((bucket, index) => (
                            <div className="ec2-instance-item" key={bucket.name || bucket.bucket_name || index}>
                              <p><strong>Bucket:</strong> {bucket.name || bucket.bucket_name || "Unnamed bucket"}</p>
                            </div>
                          )) : <p>No S3 buckets found.</p>}
                        </div>

                        <div className="ec2-details">
                          <h3>RDS Database Details</h3>
                          {rdsData.databases?.length ? rdsData.databases.map((db) => (
                            <div className="ec2-instance-item" key={db.db_identifier}>
                              <p><strong>Identifier:</strong> {db.db_identifier}</p>
                              <p><strong>Status:</strong> {db.status}</p>
                              <p><strong>Engine:</strong> {db.engine}</p>
                              <p><strong>Instance class:</strong> {db.instance_class}</p>
                            </div>
                          )) : <p>No RDS databases found.</p>}
                        </div>

                        <div className="ec2-details">
                          <h3>VPC Network Details</h3>
                          {vpcData.vpcs?.length ? vpcData.vpcs.map((vpc) => (
                            <div className="ec2-instance-item" key={vpc.vpc_id}>
                              <p><strong>VPC ID:</strong> {vpc.vpc_id}</p>
                              <p><strong>CIDR:</strong> {vpc.cidr_block}</p>
                              <p><strong>State:</strong> {vpc.state}</p>
                              <p><strong>Default VPC:</strong> {vpc.is_default ? "Yes" : "No"}</p>
                            </div>
                          )) : <p>No VPC networks found.</p>}
                        </div>
                      </div>
                    ) : (
                      <span className="feature-status">
                        Waiting for AWS data
                      </span>
                    )}
                  </div>

                  {/* TERRAFORM */}
                  <div className="content-card feature-card">
                    <div className="overview-card-icon purple">⌘</div>
                    <h2>Terraform</h2>
                    <p>Generate and validate Infrastructure as Code.</p>
                    <span className="feature-status">Planned</span>
                  </div>

                  {/* RESOURCE MONITORING */}
                  <div className="content-card feature-card">
                    <div className="overview-card-icon green">▣</div>
                    <h2>Resource Monitoring</h2>
                    <p>
                      View and monitor cloud resource information.
                    </p>
                    <span className="feature-status">Planned</span>
                  </div>
                </div>
              </section>
            )}

            {/* DEVOPS PAGE */}
            {activePage === "DevOps" && (
              <section>
                <div className="page-heading">
                  <span className="eyebrow">AUTOMATION WORKSPACE</span>
                  <h1>DevOps</h1>
                  <p>
                    Explore tools and services for automating software
                    delivery.
                  </p>
                </div>

                <div className="feature-grid">
                  <div className="content-card feature-card">
                    <div className="overview-card-icon blue">◈</div>
                    <h2>GitHub</h2>
                    <p>Connect repositories and manage source code.</p>
                    <span className="feature-status">Planned</span>
                  </div>

                  <div className="content-card feature-card">
                    <div className="overview-card-icon orange">⚙</div>
                    <h2>Jenkins</h2>
                    <p>Automate builds and CI/CD pipelines.</p>
                    <span className="feature-status">Planned</span>
                  </div>

                  <div className="content-card feature-card">
                    <div className="overview-card-icon green">▣</div>
                    <h2>Docker</h2>
                    <p>Build and manage application containers.</p>
                    <span className="feature-status">Planned</span>
                  </div>
                </div>
              </section>
            )}

          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
