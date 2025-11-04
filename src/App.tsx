import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { VisualBuilderPage } from './pages/VisualBuilderPage';
import { CodeEditorPage } from './pages/CodeEditorPage';

function Navigation() {
  const location = useLocation();

  return (
    <header className="bg-white border-b border-gray-200 shadow-sm px-6 py-4">
      <div className="flex items-center justify-between max-w-screen-2xl mx-auto">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Jinja2 Prompt Playground
          </h1>
          <p className="text-sm text-gray-600 mt-0.5">
            Visual template builder for customer support prompts
          </p>
        </div>

        <div className="flex items-center gap-4">
          {/* Navigation Tabs */}
          <nav className="flex gap-2">
            <Link
              to="/"
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                location.pathname === '/'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Visual Builder
            </Link>
            <Link
              to="/code-editor"
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                location.pathname === '/code-editor'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Code Editor
            </Link>
          </nav>

          <a
            href="https://jinja.palletsprojects.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-blue-600 hover:text-blue-700 font-medium transition-colors flex items-center gap-1"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            Jinja2 Docs
          </a>
        </div>
      </div>
    </header>
  );
}

function App() {
  return (
    <BrowserRouter>
      <div className="h-screen flex flex-col bg-gradient-to-br from-gray-50 to-gray-100">
        <Navigation />

        <div className="flex-1 overflow-hidden">
          <Routes>
            <Route path="/" element={<VisualBuilderPage />} />
            <Route path="/code-editor" element={<CodeEditorPage />} />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;
