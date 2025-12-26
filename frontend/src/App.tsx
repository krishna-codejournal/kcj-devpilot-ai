import { useState, useEffect } from 'react';
import './App.css';
import Header from './components/Common/Header';
import InputBox from './components/Common/InputBox';

interface Session {
  id: string;
  name: string;
  type: 'qa' | 'issue' | 'export';
  messages: Array<{role: string; content: string}>;
  createdAt: string;
  reportId?: string;
  uploadedFile?: string;
}

function App() {
  const [error, setError] = useState<string | null>(null);
  const [sessions, setSessions] = useState<Session[]>(() => {
    // Load sessions from localStorage on mount
    const saved = localStorage.getItem('devpilot_sessions');
    return saved ? JSON.parse(saved) : [];
  });
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [selectedType, setSelectedType] = useState<'qa' | 'issue' | 'export'>('qa');
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [hoveredSessionId, setHoveredSessionId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [reports, setReports] = useState<Array<{id: string; name: string; description: string; icon: string}>>([]);
  const [selectedReport, setSelectedReport] = useState<string | null>(null);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [qaStage, setQaStage] = useState<'report-select' | 'file-upload' | 'chat'>('report-select');

  useEffect(() => {
    // Save sessions to localStorage whenever they change
    localStorage.setItem('devpilot_sessions', JSON.stringify(sessions));
  }, [sessions]);

  useEffect(() => {
    // Load sessions from localStorage on mount
    const saved = localStorage.getItem('devpilot_sessions');
    setSessions(saved ? JSON.parse(saved) : []);
    
    // Fetch available reports
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const response = await fetch('http://127.0.0.1:8000/api/qa/reports');
      if (response.ok) {
        const data = await response.json();
        setReports(data);
      }
    } catch (err) {
      console.log('Could not fetch reports, using defaults');
      setReports([
        { id: 'sales_report', name: 'Sales Report', description: 'Monthly sales performance', icon: '📊' },
        { id: 'collection_report', name: 'Collection Report', description: 'Payment collection data', icon: '💰' },
        { id: 'pl_report', name: 'P&L Report', description: 'Profit and Loss analysis', icon: '📈' }
      ]);
    }
  };

  if (error) {
    return (
      <div style={{ padding: '20px', color: 'red', fontSize: '16px', fontFamily: 'monospace' }}>
        <h2>Error Loading App</h2>
        <p>{error}</p>
      </div>
    );
  }

  const handleStartSession = () => {
    let stageName = selectedType.toUpperCase();
    if (selectedType === 'qa') {
      stageName = 'QA Analysis';
    }
    
    const newSession: Session = {
      id: Date.now().toString(),
      name: stageName,
      type: selectedType,
      messages: [],
      createdAt: new Date().toISOString(),
      reportId: selectedType === 'qa' ? selectedReport || undefined : undefined,
      uploadedFile: undefined
    };
    setSessions([newSession, ...sessions]);
    setActiveSessionId(newSession.id);
    
    // Reset QA stages when starting new session
    if (selectedType === 'qa') {
      setQaStage('report-select');
      setSelectedReport(null);
      setUploadedFile(null);
    }
  };

  const activeSession = sessions.find(s => s.id === activeSessionId);

  const getSessionDisplayName = (session: Session) => {
    if (session.messages.length > 0) {
      const firstMessage = session.messages.find(m => m.role === 'user')?.content || '';
      return firstMessage.substring(0, 35) + (firstMessage.length > 35 ? '...' : '');
    }
    return session.name;
  };

  const handleRenameSession = (sessionId: string) => {
    const session = sessions.find(s => s.id === sessionId);
    if (session) {
      setEditingSessionId(sessionId);
      setEditingName(session.name);
    }
  };

  const handleSaveRename = (sessionId: string) => {
    setSessions(sessions.map(s => 
      s.id === sessionId ? { ...s, name: editingName } : s
    ));
    setEditingSessionId(null);
    setEditingName('');
  };

  const handleDeleteSession = (sessionId: string) => {
    if (window.confirm('Delete this session?')) {
      const newSessions = sessions.filter(s => s.id !== sessionId);
      setSessions(newSessions);
      if (activeSessionId === sessionId) {
        setActiveSessionId(newSessions.length > 0 ? newSessions[0].id : null);
      }
    }
  };

  const handleSend = async () => {
    if (!activeSession || !input.trim()) return;

    setLoading(true);
    const userMessage = input;

    // Update active session with new message
    setSessions(sessions.map(s => {
      if (s.id === activeSessionId) {
        return {
          ...s,
          messages: [...s.messages, { role: 'user', content: userMessage }]
        };
      }
      return s;
    }));

    setInput('');

    // Handle different session types
    if (activeSession.type === 'qa') {
      // QA Analysis with backend
      try {
        const response = await fetch('http://127.0.0.1:8000/api/qa/analyze', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            session_id: activeSession.id,
            query: userMessage,
            report_id: activeSession.reportId,
            file_content: activeSession.uploadedFile
          })
        });

        if (response.ok) {
          const data = await response.json();
          setSessions(sessions => sessions.map(s => {
            if (s.id === activeSessionId) {
              return {
                ...s,
                messages: [...s.messages, { role: 'assistant', content: data.analysis || generateMockQAResponse(userMessage, activeSession.reportId) }]
              };
            }
            return s;
          }));
        } else {
          throw new Error('Analysis failed');
        }
      } catch (err) {
        console.log('Using mock QA response');
        // Fall back to mock response
        setSessions(sessions => sessions.map(s => {
          if (s.id === activeSessionId) {
            return {
              ...s,
              messages: [...s.messages, { role: 'assistant', content: generateMockQAResponse(userMessage, activeSession.reportId) }]
            };
          }
          return s;
        }));
      }
    } else {
      // Default simulated response for issue and other types
      setTimeout(() => {
        setSessions(sessions => sessions.map(s => {
          if (s.id === activeSessionId) {
            return {
              ...s,
              messages: [...s.messages, { role: 'assistant', content: `Processing your query: "${userMessage}". In production, this would connect to the backend API.` }]
            };
          }
          return s;
        }));
        setLoading(false);
      }, 1000);
      return;
    }

    setLoading(false);
  };

  const generateMockQAResponse = (query: string, reportId?: string) => {
    const reportName = reports.find(r => r.id === reportId)?.name || 'Report';
    
    if (query.toLowerCase().includes('total') || query.toLowerCase().includes('sum')) {
      return `Based on the ${reportName}, the total value is $${Math.floor(Math.random() * 100000) + 10000}. This represents a ${Math.random() > 0.5 ? 'increase' : 'decrease'} of ${Math.floor(Math.random() * 20)}% compared to the previous period.`;
    } else if (query.toLowerCase().includes('trend') || query.toLowerCase().includes('growth')) {
      return `The ${reportName} shows a ${Math.random() > 0.5 ? 'positive' : 'negative'} trend with ${Math.floor(Math.random() * 50)}% ${Math.random() > 0.5 ? 'growth' : 'decline'}. The peak was in ${['January', 'February', 'March', 'April', 'May', 'June'][Math.floor(Math.random() * 6)]}.`;
    } else if (query.toLowerCase().includes('compare')) {
      return `Comparing the segments in your ${reportName}: Segment A leads with ${Math.floor(Math.random() * 40)}%, followed by Segment B with ${Math.floor(Math.random() * 40)}%. The variance suggests an opportunity for optimization.`;
    } else {
      return `Analysis of your ${reportName}: Based on the uploaded data, ${['the metrics show strong performance', 'there are some areas for improvement', 'the data indicates seasonal patterns', 'we can see clear correlations'][Math.floor(Math.random() * 4)]}. Would you like me to dive deeper into any specific aspect?`;
    }
  };

  const generateMockData = (query: string) => {
    // Mock data based on query
    const mockUsers = [
      { id: 1, name: 'John Doe', email: 'john@example.com', age: 28, created_at: '2024-01-15' },
      { id: 2, name: 'Jane Smith', email: 'jane@example.com', age: 32, created_at: '2024-02-20' },
      { id: 3, name: 'Bob Johnson', email: 'bob@example.com', age: 45, created_at: '2024-03-10' },
      { id: 4, name: 'Alice Williams', email: 'alice@example.com', age: 29, created_at: '2024-04-05' },
      { id: 5, name: 'Charlie Brown', email: 'charlie@example.com', age: 35, created_at: '2024-05-12' }
    ];

    const mockOrders = [
      { order_id: 101, user_id: 1, amount: 250.50, status: 'completed', date: '2024-06-01' },
      { order_id: 102, user_id: 2, amount: 500.00, status: 'pending', date: '2024-06-02' },
      { order_id: 103, user_id: 1, amount: 150.75, status: 'completed', date: '2024-06-03' },
      { order_id: 104, user_id: 3, amount: 1200.00, status: 'completed', date: '2024-06-04' },
      { order_id: 105, user_id: 4, amount: 350.25, status: 'cancelled', date: '2024-06-05' }
    ];

    let data = [];
    if (query.toLowerCase().includes('user')) {
      data = mockUsers;
    } else if (query.toLowerCase().includes('order')) {
      data = mockOrders;
    } else {
      data = mockUsers.slice(0, 3); // Default to users
    }

    return data;
  };

  const downloadCSV = (data: any[], filename: string) => {
    if (data.length === 0) {
      alert('No data to export');
      return;
    }

    // Get column headers
    const headers = Object.keys(data[0]);
    
    // Create CSV content
    const csvContent = [
      headers.join(','),
      ...data.map(row =>
        headers.map(header => {
          const value = row[header];
          // Escape quotes in values
          return typeof value === 'string' && value.includes(',') 
            ? `"${value.replace(/"/g, '""')}"` 
            : value;
        }).join(',')
      )
    ].join('\n');

    // Create blob and download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportData = async () => {
    if (!activeSession || !input.trim()) {
      alert('Please enter a SQL query');
      return;
    }

    setLoading(true);
    const query = input;

    // Save query as user message first
    setSessions(sessions.map(s => {
      if (s.id === activeSessionId) {
        return {
          ...s,
          messages: [...s.messages, { role: 'user', content: query }]
        };
      }
      return s;
    }));

    try {
      // Try real backend first
      try {
        const response = await fetch('http://127.0.0.1:8000/api/export/generate', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            session_id: activeSession.id,
            format: 'csv',
            query: query
          })
        });

        if (response.ok) {
          const blob = await response.blob();
          const url = window.URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `export_${new Date().getTime()}.csv`;
          link.click();
          window.URL.revokeObjectURL(url);

          setSuccessMessage('✅ Data exported successfully!');
          setTimeout(() => setSuccessMessage(''), 3000);
          setInput('');
          setLoading(false);
          return;
        }
      } catch (backendErr) {
        console.log('Backend not available, using mock data...');
      }

      // Fall back to mock data
      const mockData = generateMockData(query);
      downloadCSV(mockData, `export_${new Date().getTime()}.csv`);

      setSuccessMessage(`✅ Mock data exported! (${mockData.length} rows)`);
      setTimeout(() => setSuccessMessage(''), 3000);

      setInput('');
    } catch (err) {
      alert('Export failed: ' + (err instanceof Error ? err.message : 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      <Header />
      {successMessage && (
        <div style={{
          padding: '12px 20px',
          backgroundColor: '#4caf50',
          color: 'white',
          textAlign: 'center',
          fontSize: '13px',
          fontWeight: 'bold'
        }}>
          {successMessage}
        </div>
      )}
      <div className="main-content">
        {/* Left Panel - Sessions History */}
        <div style={{ 
          width: '280px', 
          borderRight: '1px solid #e0e0e0', 
          display: 'flex', 
          flexDirection: 'column',
          backgroundColor: '#f9f9f9',
          height: '100%'
        }}>
          {/* Sessions List */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '15px' }}>
            <h3 style={{ margin: '0 0 15px 0', fontSize: '14px', color: '#333' }}>Your Chats</h3>
            {sessions.length === 0 ? (
              <div style={{ color: '#999', fontSize: '12px', textAlign: 'center', marginTop: '20px' }}>
                No sessions yet. Start a new session below.
              </div>
            ) : (
              sessions.map(session => (
                <div
                  key={session.id}
                  style={{ position: 'relative', marginBottom: '6px' }}
                  onMouseEnter={() => setHoveredSessionId(session.id)}
                  onMouseLeave={() => setHoveredSessionId(null)}
                >
                  {editingSessionId === session.id ? (
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <input
                        type="text"
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            handleSaveRename(session.id);
                          }
                          if (e.key === 'Escape') {
                            setEditingSessionId(null);
                          }
                        }}
                        autoFocus
                        style={{
                          flex: 1,
                          padding: '6px',
                          borderRadius: '4px',
                          border: '1px solid #667eea',
                          fontSize: '13px'
                        }}
                      />
                      <button
                        onClick={() => handleSaveRename(session.id)}
                        style={{
                          padding: '6px 10px',
                          backgroundColor: '#667eea',
                          color: 'white',
                          border: 'none',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontSize: '12px',
                          whiteSpace: 'nowrap'
                        }}
                      >
                        Save
                      </button>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                      <button
                        onClick={() => setActiveSessionId(session.id)}
                        style={{
                          flex: 1,
                          padding: '8px 10px',
                          backgroundColor: activeSessionId === session.id ? '#667eea' : '#fff',
                          color: activeSessionId === session.id ? '#fff' : '#333',
                          border: '1px solid #ddd',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          textAlign: 'left',
                          fontSize: '13px',
                          transition: 'all 0.2s',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap'
                        }}
                        onMouseOver={(e) => {
                          if (activeSessionId !== session.id) {
                            e.currentTarget.style.backgroundColor = '#f0f0f0';
                          }
                        }}
                        onMouseOut={(e) => {
                          if (activeSessionId !== session.id) {
                            e.currentTarget.style.backgroundColor = '#fff';
                          }
                        }}
                        title={getSessionDisplayName(session)}
                      >
                        {getSessionDisplayName(session)}
                      </button>
                      {hoveredSessionId === session.id && (
                        <>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRenameSession(session.id);
                            }}
                            style={{
                              padding: '6px 8px',
                              backgroundColor: 'transparent',
                              color: activeSessionId === session.id ? '#fff' : '#666',
                              border: 'none',
                              cursor: 'pointer',
                              fontSize: '14px',
                              flexShrink: 0
                            }}
                            title="Rename"
                          >
                            ✏️
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteSession(session.id);
                            }}
                            style={{
                              padding: '6px 8px',
                              backgroundColor: 'transparent',
                              color: activeSessionId === session.id ? '#fff' : '#d32f2f',
                              border: 'none',
                              cursor: 'pointer',
                              fontSize: '14px',
                              flexShrink: 0
                            }}
                            title="Delete"
                          >
                            🗑️
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          {/* Start New Session */}
          <div style={{ padding: '15px', borderTop: '1px solid #e0e0e0' }}>
            <label style={{ display: 'block', marginBottom: '10px', fontSize: '12px', fontWeight: 'bold', color: '#333' }}>
              Select Utility
            </label>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value as 'qa' | 'issue' | 'export')}
              style={{
                width: '100%',
                padding: '8px',
                marginBottom: '10px',
                borderRadius: '6px',
                border: '1px solid #ddd',
                fontSize: '12px'
              }}
            >
              <option value="qa">💬 Q&A Analysis</option>
              <option value="issue">⚠️ Issue Detection</option>
              <option value="export">📥 Export Data</option>
            </select>
            <button
              onClick={handleStartSession}
              style={{
                width: '100%',
                padding: '10px',
                backgroundColor: '#667eea',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '12px',
                fontWeight: 'bold'
              }}
            >
              ✨ Start
            </button>
          </div>
        </div>

        {/* Right Panel - Chat */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '20px', gap: '20px' }}>
          {!activeSession ? (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '48px', marginBottom: '20px' }}>🚀</div>
                <h2 style={{ margin: '0 0 10px 0' }}>Welcome to DevPilot AI</h2>
                <p>Select a utility and click "Start Session" to begin</p>
              </div>
            </div>
          ) : (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ margin: 0 }}>
                  {activeSession.type === 'qa' ? '💬 Q&A Analysis' : 
                   activeSession.type === 'issue' ? '⚠️ Issue Detection' : 
                   '📥 Export Data'}
                </h2>
              </div>

              {activeSession.type === 'export' ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                  <div style={{ 
                    padding: '20px', 
                    backgroundColor: '#f5f5f5', 
                    borderRadius: '8px',
                    border: '1px solid #ddd'
                  }}>
                    <h3 style={{ margin: '0 0 10px 0', fontSize: '14px' }}>📊 Export Data to CSV</h3>
                    <p style={{ margin: '0', color: '#666', fontSize: '12px' }}>
                      Enter your SQL query below to export data
                    </p>
                  </div>

                  <textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Enter your SQL query here... (e.g., SELECT * FROM users)"
                    style={{
                      flex: 1,
                      padding: '12px',
                      borderRadius: '6px',
                      border: '1px solid #ddd',
                      fontSize: '13px',
                      fontFamily: 'monospace',
                      minHeight: '200px',
                      resize: 'vertical'
                    }}
                  />

                  <button
                    onClick={handleExportData}
                    disabled={loading}
                    style={{
                      padding: '12px 20px',
                      backgroundColor: loading ? '#ccc' : '#667eea',
                      color: 'white',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: loading ? 'not-allowed' : 'pointer',
                      fontSize: '14px',
                      fontWeight: 'bold',
                      opacity: loading ? 0.7 : 1
                    }}
                  >
                    {loading ? '⏳ Exporting...' : '📥 Export to CSV'}
                  </button>
                </div>
              ) : activeSession.type === 'qa' ? (
                // QA ANALYSIS - MULTI-STAGE FLOW
                <>
                  {qaStage === 'report-select' ? (
                    // Stage 1: Report Selection
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                      <div style={{ 
                        padding: '20px', 
                        backgroundColor: '#f5f5f5', 
                        borderRadius: '8px',
                        border: '1px solid #ddd'
                      }}>
                        <h3 style={{ margin: '0 0 10px 0', fontSize: '14px' }}>📋 Select a Report</h3>
                        <p style={{ margin: '0', color: '#666', fontSize: '12px' }}>
                          Choose which report to analyze
                        </p>
                      </div>

                      <div style={{ 
                        display: 'grid', 
                        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                        gap: '15px',
                        flex: 1
                      }}>
                        {reports.map((report) => (
                          <div
                            key={report.id}
                            onClick={() => {
                              setSelectedReport(report.id);
                              setQaStage('file-upload');
                            }}
                            style={{
                              padding: '20px',
                              backgroundColor: selectedReport === report.id ? '#e3f2fd' : '#fff',
                              border: selectedReport === report.id ? '2px solid #667eea' : '1px solid #ddd',
                              borderRadius: '8px',
                              cursor: 'pointer',
                              transition: 'all 0.3s ease',
                              boxShadow: selectedReport === report.id ? '0 4px 8px rgba(102, 126, 234, 0.2)' : 'none'
                            }}
                            onMouseEnter={(e) => {
                              if (selectedReport !== report.id) {
                                e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
                              }
                            }}
                            onMouseLeave={(e) => {
                              if (selectedReport !== report.id) {
                                e.currentTarget.style.boxShadow = 'none';
                              }
                            }}
                          >
                            <div style={{ fontSize: '32px', marginBottom: '10px' }}>{report.icon}</div>
                            <h4 style={{ margin: '0 0 5px 0', fontSize: '14px', fontWeight: 'bold' }}>{report.name}</h4>
                            <p style={{ margin: '0', color: '#666', fontSize: '12px' }}>{report.description}</p>
                          </div>
                        ))}
                      </div>

                      {selectedReport && (
                        <button
                          onClick={() => setQaStage('file-upload')}
                          style={{
                            padding: '12px 20px',
                            backgroundColor: '#667eea',
                            color: 'white',
                            border: 'none',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontSize: '14px',
                            fontWeight: 'bold',
                            alignSelf: 'flex-end'
                          }}
                        >
                          Next → Upload File
                        </button>
                      )}
                    </div>
                  ) : qaStage === 'file-upload' ? (
                    // Stage 2: File Upload
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                      <div style={{ 
                        padding: '20px', 
                        backgroundColor: '#f5f5f5', 
                        borderRadius: '8px',
                        border: '1px solid #ddd'
                      }}>
                        <h3 style={{ margin: '0 0 5px 0', fontSize: '14px' }}>📁 Upload File</h3>
                        <p style={{ margin: '0', color: '#666', fontSize: '12px' }}>
                          Selected Report: <strong>{reports.find(r => r.id === selectedReport)?.name || 'Unknown'}</strong>
                        </p>
                      </div>

                      <div style={{
                        padding: '40px',
                        border: '2px dashed #667eea',
                        borderRadius: '8px',
                        backgroundColor: '#f0f4ff',
                        textAlign: 'center',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease'
                      }}
                        onDragOver={(e) => {
                          e.preventDefault();
                          e.currentTarget.style.backgroundColor = '#e3f2fd';
                        }}
                        onDragLeave={(e) => {
                          e.currentTarget.style.backgroundColor = '#f0f4ff';
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          const files = e.dataTransfer.files;
                          if (files.length > 0) {
                            setUploadedFile(files[0]);
                          }
                        }}
                      >
                        <div style={{ fontSize: '32px', marginBottom: '10px' }}>📤</div>
                        <p style={{ margin: '0 0 10px 0', fontSize: '14px', fontWeight: 'bold' }}>
                          {uploadedFile ? `✅ ${uploadedFile.name}` : 'Drag and drop your file here'}
                        </p>
                        <label style={{
                          display: 'inline-block',
                          padding: '8px 16px',
                          backgroundColor: '#667eea',
                          color: 'white',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          fontSize: '12px',
                          fontWeight: 'bold'
                        }}>
                          Browse Files
                          <input
                            type="file"
                            onChange={(e) => {
                              if (e.target.files && e.target.files.length > 0) {
                                setUploadedFile(e.target.files[0]);
                              }
                            }}
                            style={{ display: 'none' }}
                            accept=".csv,.json,.txt,.pdf"
                          />
                        </label>
                      </div>

                      <div style={{ display: 'flex', gap: '10px', justifyContent: 'space-between' }}>
                        <button
                          onClick={() => setQaStage('report-select')}
                          style={{
                            padding: '12px 20px',
                            backgroundColor: '#f0f0f0',
                            color: '#333',
                            border: '1px solid #ddd',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontSize: '14px',
                            fontWeight: 'bold'
                          }}
                        >
                          ← Back
                        </button>
                        <button
                          onClick={() => {
                            if (uploadedFile) {
                              setQaStage('chat');
                              setSessions(sessions.map(s => 
                                s.id === activeSession.id 
                                  ? { ...s, reportId: selectedReport, uploadedFile: uploadedFile.name }
                                  : s
                              ));
                            }
                          }}
                          disabled={!uploadedFile}
                          style={{
                            padding: '12px 20px',
                            backgroundColor: uploadedFile ? '#667eea' : '#ccc',
                            color: 'white',
                            border: 'none',
                            borderRadius: '6px',
                            cursor: uploadedFile ? 'pointer' : 'not-allowed',
                            fontSize: '14px',
                            fontWeight: 'bold'
                          }}
                        >
                          Next → Analyze
                        </button>
                      </div>
                    </div>
                  ) : (
                    // Stage 3: Analysis Chat
                    <>
                      <div style={{ 
                        padding: '12px 15px',
                        backgroundColor: '#f0f4ff',
                        borderRadius: '6px',
                        border: '1px solid #d0dcff',
                        fontSize: '12px',
                        color: '#333'
                      }}>
                        <strong>Report:</strong> {reports.find(r => r.id === selectedReport)?.name} | 
                        <strong style={{ marginLeft: '10px' }}>File:</strong> {activeSession.uploadedFile || uploadedFile?.name || 'Unknown'}
                      </div>

                      <div style={{ 
                        flex: 1, 
                        overflowY: 'auto', 
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '16px',
                        padding: '24px',
                        backgroundColor: '#fff',
                        borderRadius: '0'
                      }}>
                        {activeSession.messages.length === 0 ? (
                          <div style={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            justifyContent: 'center', 
                            flex: 1,
                            color: '#999', 
                            textAlign: 'center',
                            flexDirection: 'column'
                          }}>
                            <div style={{ fontSize: '48px', marginBottom: '16px' }}>💭</div>
                            <p style={{ fontSize: '16px', margin: 0 }}>Ask a question about your {reports.find(r => r.id === selectedReport)?.name.toLowerCase()}</p>
                          </div>
                        ) : (
                          <>
                            {activeSession.messages.map((msg, idx) => (
                              <div key={idx} style={{ 
                                display: 'flex',
                                gap: '12px',
                                animation: 'fadeIn 0.3s ease-in'
                              }}>
                                <div style={{
                                  fontSize: '24px',
                                  flexShrink: 0,
                                  marginTop: '4px'
                                }}>
                                  {msg.role === 'user' ? '👤' : '🤖'}
                                </div>
                                <div style={{
                                  flex: 1,
                                  paddingTop: '4px'
                                }}>
                                  <div style={{
                                    fontSize: '14px',
                                    fontWeight: '600',
                                    marginBottom: '6px',
                                    color: msg.role === 'user' ? '#333' : '#0066cc'
                                  }}>
                                    {msg.role === 'user' ? 'You' : 'Assistant'}
                                  </div>
                                  <div style={{
                                    fontSize: '15px',
                                    lineHeight: '1.5',
                                    color: '#333',
                                    whiteSpace: 'pre-wrap',
                                    wordBreak: 'break-word'
                                  }}>
                                    {msg.content}
                                  </div>
                                </div>
                              </div>
                            ))}
                            {loading && (
                              <div style={{ 
                                display: 'flex',
                                gap: '12px',
                                animation: 'fadeIn 0.3s ease-in'
                              }}>
                                <div style={{
                                  fontSize: '24px',
                                  flexShrink: 0,
                                  marginTop: '4px'
                                }}>
                                  🤖
                                </div>
                                <div style={{
                                  flex: 1,
                                  paddingTop: '4px'
                                }}>
                                  <div style={{
                                    fontSize: '14px',
                                    fontWeight: '600',
                                    marginBottom: '6px',
                                    color: '#0066cc'
                                  }}>
                                    Assistant
                                  </div>
                                  <div style={{
                                    fontSize: '15px',
                                    color: '#999',
                                    display: 'flex',
                                    gap: '4px',
                                    alignItems: 'center'
                                  }}>
                                    <span style={{
                                      width: '8px',
                                      height: '8px',
                                      borderRadius: '50%',
                                      backgroundColor: '#ccc',
                                      animation: 'pulse 1.4s infinite',
                                      animationDelay: '0s'
                                    }}></span>
                                    <span style={{
                                      width: '8px',
                                      height: '8px',
                                      borderRadius: '50%',
                                      backgroundColor: '#ccc',
                                      animation: 'pulse 1.4s infinite',
                                      animationDelay: '0.2s'
                                    }}></span>
                                    <span style={{
                                      width: '8px',
                                      height: '8px',
                                      borderRadius: '50%',
                                      backgroundColor: '#ccc',
                                      animation: 'pulse 1.4s infinite',
                                      animationDelay: '0.4s'
                                    }}></span>
                                  </div>
                                </div>
                              </div>
                            )}
                          </>
                        )}
                      </div>

                      {/* Input Area */}
                      <div style={{
                        padding: '16px 24px',
                        borderTop: '1px solid #e5e5e5',
                        backgroundColor: '#fff'
                      }}>
                        <InputBox 
                          onSend={handleSend}
                          value={input}
                          onChange={setInput}
                          disabled={loading}
                          placeholder={`Ask about your ${reports.find(r => r.id === selectedReport)?.name.toLowerCase()}...`}
                        />
                      </div>
                    </>
                  )}
                </>
              ) : (
                <>
                  <div style={{ 
                    flex: 1, 
                    overflowY: 'auto', 
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '16px',
                    padding: '24px',
                    backgroundColor: '#fff',
                    borderRadius: '0'
                  }}>
                    {activeSession.messages.length === 0 ? (
                      <div style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center', 
                        flex: 1,
                        color: '#999', 
                        textAlign: 'center',
                        flexDirection: 'column'
                      }}>
                        <div style={{ fontSize: '48px', marginBottom: '16px' }}>💭</div>
                        <p style={{ fontSize: '16px', margin: 0 }}>Start the conversation by typing a message</p>
                      </div>
                    ) : (
                      <>
                        {activeSession.messages.map((msg, idx) => (
                          <div key={idx} style={{ 
                            display: 'flex',
                            gap: '12px',
                            animation: 'fadeIn 0.3s ease-in'
                          }}>
                            <div style={{
                              fontSize: '24px',
                              flexShrink: 0,
                              marginTop: '4px'
                            }}>
                              {msg.role === 'user' ? '👤' : '🤖'}
                            </div>
                            <div style={{
                              flex: 1,
                              paddingTop: '4px'
                            }}>
                              <div style={{
                                fontSize: '14px',
                                fontWeight: '600',
                                marginBottom: '6px',
                                color: msg.role === 'user' ? '#333' : '#0066cc'
                              }}>
                                {msg.role === 'user' ? 'You' : 'Assistant'}
                              </div>
                              <div style={{
                                fontSize: '15px',
                                lineHeight: '1.5',
                                color: '#333',
                                whiteSpace: 'pre-wrap',
                                wordBreak: 'break-word'
                              }}>
                                {msg.content}
                              </div>
                            </div>
                          </div>
                        ))}
                        {loading && (
                          <div style={{ 
                            display: 'flex',
                            gap: '12px',
                            animation: 'fadeIn 0.3s ease-in'
                          }}>
                            <div style={{
                              fontSize: '24px',
                              flexShrink: 0,
                              marginTop: '4px'
                            }}>
                              🤖
                            </div>
                            <div style={{
                              flex: 1,
                              paddingTop: '4px'
                            }}>
                              <div style={{
                                fontSize: '14px',
                                fontWeight: '600',
                                marginBottom: '6px',
                                color: '#0066cc'
                              }}>
                                Assistant
                              </div>
                              <div style={{
                                fontSize: '15px',
                                color: '#999',
                                display: 'flex',
                                gap: '4px',
                                alignItems: 'center'
                              }}>
                                <span style={{
                                  width: '8px',
                                  height: '8px',
                                  borderRadius: '50%',
                                  backgroundColor: '#ccc',
                                  animation: 'pulse 1.4s infinite',
                                  animationDelay: '0s'
                                }}></span>
                                <span style={{
                                  width: '8px',
                                  height: '8px',
                                  borderRadius: '50%',
                                  backgroundColor: '#ccc',
                                  animation: 'pulse 1.4s infinite',
                                  animationDelay: '0.2s'
                                }}></span>
                                <span style={{
                                  width: '8px',
                                  height: '8px',
                                  borderRadius: '50%',
                                  backgroundColor: '#ccc',
                                  animation: 'pulse 1.4s infinite',
                                  animationDelay: '0.4s'
                                }}></span>
                              </div>
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </div>

                  {/* Input Area */}
                  <div style={{
                    padding: '16px 24px',
                    borderTop: '1px solid #e5e5e5',
                    backgroundColor: '#fff'
                  }}>
                    <InputBox 
                      onSend={handleSend}
                      value={input}
                      onChange={setInput}
                      disabled={loading}
                      placeholder={`Ask about your data (${activeSession.type.toUpperCase()})...`}
                    />
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;

