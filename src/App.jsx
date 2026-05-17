import { SignedIn, SignedOut, RedirectToSignIn, UserButton, useUser, useAuth } from "@clerk/clerk-react";
import { useState, useEffect } from "react";
import { Eye, EyeOff, Database, MessageSquare, History, Loader2, Search, Code2, Table } from "lucide-react";

const BACKEND_URL = "http://localhost:3001"; // your backend
// https://querysystembackend.onrender.com

export default function App() {
  const { user } = useUser();
  const { getToken } = useAuth(); // ✅ useAuth hook for token
  const [dbUrl, setDbUrl] = useState("");
  const [question, setQuestion] = useState("");
  const [followUp, setFollowUp] = useState(false);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showSql, setShowSql] = useState(false);

  const askQuestion = async () => {
    if (!dbUrl || !question) return;
    setLoading(true);
    try {
      const token = await getToken(); // ✅ get JWT from Clerk
      const res = await fetch(`${BACKEND_URL}/ask`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ dbUrl, question, followUp }),
      });
      const data = await res.json();
      setResult(data);
      fetchHistory();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchHistory = async () => {
    if (!dbUrl) return;
    try {
      const token = await getToken();
      const res = await fetch(
        `${BACKEND_URL}/history?dbUrl=${encodeURIComponent(dbUrl)}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      const data = await res.json();
      setHistory(data.reverse()); // latest first
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (dbUrl) fetchHistory();
  }, [dbUrl]);

  // Function to render results as table
  const renderTable = (rows) => {
    if (!rows || rows.length === 0) {
      return (
        <div className="text-center py-8 text-gray-500">
          <Table className="w-12 h-12 mx-auto mb-2 opacity-50" />
          <p>No results found</p>
        </div>
      );
    }

    const columns = Object.keys(rows[0]);
    
    return (
      <div className="overflow-x-auto rounded-lg border border-gray-200">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              {columns.map((col) => (
                <th
                  key={col}
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {rows.map((row, i) => (
              <tr key={i} className="hover:bg-gray-50 transition-colors">
                {columns.map((col) => (
                  <td key={col} className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {typeof row[col] === 'object' ? JSON.stringify(row[col]) : String(row[col])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* If user is NOT signed in → redirect to Sign In page */}
      {/* <SignedOut>
        <RedirectToSignIn />
      </SignedOut> */}

      {/* If user IS signed in → show the app */}
      {/* <SignedIn> */}
        {/* Header */}
        <div className="bg-white shadow-sm border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-6">
              <div className="flex items-center space-x-4">
                <div className="bg-blue-600 p-2 rounded-lg">
                  <Database className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">Database Query Assistant</h1>
                  <p className="text-gray-600">Welcome back, {user?.fullName}</p>
                </div>
              </div>
              <UserButton />
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Main Query Section */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Input Card */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center space-x-2 mb-6">
                  <MessageSquare className="w-5 h-5 text-blue-600" />
                  <h2 className="text-lg font-semibold text-gray-900">Ask Your Database</h2>
                </div>
                
                <div className="space-y-4">
                  {/* DB URL Input */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Supabase Database URL
                    </label>
                    <div className="relative">
                      <Database className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                      <input
                        type="password"
                        value={dbUrl}
                        onChange={(e) => setDbUrl(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                        placeholder="postgresql://..."
                      />
                    </div>
                  </div>

                  {/* Question Input */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Your Question
                    </label>
                    <div className="relative">
                      <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                      <input
                        value={question}
                        onChange={(e) => setQuestion(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                        placeholder="Ask anything about your data..."
                        onKeyPress={(e) => e.key === 'Enter' && askQuestion()}
                      />
                    </div>
                  </div>

                  {/* Follow-up Checkbox */}
                  <div className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      id="followUp"
                      checked={followUp}
                      onChange={() => setFollowUp(!followUp)}
                      className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <label htmlFor="followUp" className="text-sm font-medium text-gray-700">
                      Follow-up question (use previous context)
                    </label>
                  </div>

                  {/* Ask Button */}
                  <button
                    onClick={askQuestion}
                    disabled={loading || !dbUrl || !question}
                    className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium py-3 px-4 rounded-lg transition-colors flex items-center justify-center space-x-2"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Processing...</span>
                      </>
                    ) : (
                      <>
                        <Search className="w-4 h-4" />
                        <span>Ask Question</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Results Section */}
              {result && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center space-x-2">
                      <Table className="w-5 h-5 text-green-600" />
                      <h2 className="text-lg font-semibold text-gray-900">Query Results</h2>
                    </div>
                    
                    {/* SQL Toggle Button */}
                    <button
                      onClick={() => setShowSql(!showSql)}
                      className="flex items-center space-x-2 px-3 py-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors"
                    >
                      {showSql ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      <span>{showSql ? 'Hide' : 'Show'} SQL</span>
                    </button>
                  </div>

                  {/* SQL Display */}
                  {showSql && (
                    <div className="mb-6 p-4 bg-gray-900 rounded-lg">
                      <div className="flex items-center space-x-2 mb-2">
                        <Code2 className="w-4 h-4 text-gray-400" />
                        <span className="text-sm font-medium text-gray-400">Generated SQL</span>
                      </div>
                      <pre className="text-sm text-green-400 font-mono overflow-x-auto whitespace-pre-wrap">
                        {result.sql}
                      </pre>
                    </div>
                  )}

                  {/* Results Table */}
                  <div>
                    {renderTable(result.rows)}
                  </div>
                </div>
              )}
            </div>

            {/* History Sidebar */}
            <div className="space-y-6">
              {history.length > 0 && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center space-x-2 mb-6">
                    <History className="w-5 h-5 text-purple-600" />
                    <h2 className="text-lg font-semibold text-gray-900">Recent Queries</h2>
                  </div>
                  
                  <div className="space-y-4 max-h-96 overflow-y-auto">
                    {history.map((item, i) => (
                      <div key={i} className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                        <div className="mb-2">
                          <p className="text-sm font-medium text-gray-900 mb-1">Question:</p>
                          <p className="text-sm text-gray-600 line-clamp-2">{item.question}</p>
                        </div>
                        
                        <div className="mb-2">
                          <p className="text-sm font-medium text-gray-900 mb-1">SQL:</p>
                          <code className="text-xs text-gray-600 bg-gray-100 px-2 py-1 rounded block truncate">
                            {item.sql}
                          </code>
                        </div>
                        
                        <div>
                          <p className="text-sm font-medium text-gray-900 mb-1">
                            Results: 
                            <span className="ml-1 px-2 py-0.5 bg-blue-100 text-blue-800 text-xs rounded-full">
                              {item.rows?.length || 0} rows
                            </span>
                          </p>
                        </div>
                        
                        <div className="mt-2 pt-2 border-t border-gray-100">
                          <p className="text-xs text-gray-500">
                            {new Date(item.created_at || Date.now()).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {/* Empty State for History */}
              {history.length === 0 && dbUrl && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <div className="text-center">
                    <History className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-sm font-medium text-gray-900 mb-1">No history yet</h3>
                    <p className="text-sm text-gray-500">Your recent queries will appear here</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      {/* </SignedIn> */}
    </div>
  );
}