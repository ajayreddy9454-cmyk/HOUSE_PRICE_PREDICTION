import { useCallback, useEffect, useState } from 'react';
import Layout from './components/Layout';
import HomeDashboard from './pages/HomeDashboard';
import EmployeeDetailsPage from './pages/EmployeeDetailsPage';
import PredictionResultsPage from './pages/PredictionResultsPage';
import ModelPerformancePage from './pages/ModelPerformancePage';
import PredictionHistoryPage from './pages/PredictionHistoryPage';
import AboutProjectPage from './pages/AboutProjectPage';
import { api } from './services/api';

export default function App() {
  const [activePage, setActivePage] = useState('home');
  const [backendStatus, setBackendStatus] = useState('checking');
  const [modelInfo, setModelInfo] = useState(null);
  const [modelLoading, setModelLoading] = useState(true);
  const [modelError, setModelError] = useState('');

  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState('');

  const [latestResult, setLatestResult] = useState(null);

  const loadModelInfo = useCallback(async () => {
    setModelLoading(true);
    setModelError('');
    try {
      const data = await api.getModelInfo();
      setModelInfo(data);
    } catch (err) {
      setModelError(err.message || 'Failed to load model info');
    } finally {
      setModelLoading(false);
    }
  }, []);

  const loadHistory = useCallback(async () => {
    setHistoryLoading(true);
    setHistoryError('');
    try {
      const data = await api.getHistory();
      setHistory(Array.isArray(data) ? data : data?.items || []);
    } catch (err) {
      setHistoryError(err.message || 'Failed to load prediction history');
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  const checkBackend = useCallback(async () => {
    setBackendStatus('checking');
    try {
      await api.checkHealth();
      setBackendStatus('online');
    } catch {
      setBackendStatus('offline');
    }
  }, []);

  useEffect(() => {
    checkBackend();
    loadModelInfo();
    loadHistory();
  }, [checkBackend, loadModelInfo, loadHistory]);

  const handlePredictionComplete = (result) => {
    setLatestResult(result);
    setBackendStatus('online');
    loadHistory();
    setActivePage('results');
  };

  const handleDeleteHistory = async (id) => {
    await api.deleteHistoryItem(id);
    setHistory((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <Layout
      activePage={activePage}
      onNavigate={setActivePage}
      backendStatus={backendStatus}
      selectedModelName={modelInfo?.selected_model}
    >
      {activePage === 'home' && (
        <HomeDashboard
          modelInfo={modelInfo}
          historyCount={history.length}
          onNavigate={setActivePage}
        />
      )}

      {activePage === 'predict' && (
        <EmployeeDetailsPage
          modelInfo={modelInfo}
          onPredictionComplete={handlePredictionComplete}
        />
      )}

      {activePage === 'results' && (
        <PredictionResultsPage result={latestResult} onNavigate={setActivePage} />
      )}

      {activePage === 'performance' && (
        <ModelPerformancePage
          modelInfo={modelInfo}
          loading={modelLoading}
          error={modelError}
          onRefresh={loadModelInfo}
        />
      )}

      {activePage === 'history' && (
        <PredictionHistoryPage
          history={history}
          loading={historyLoading}
          error={historyError}
          onRefresh={loadHistory}
          onDelete={handleDeleteHistory}
          onNavigate={setActivePage}
        />
      )}

      {activePage === 'about' && <AboutProjectPage modelInfo={modelInfo} />}
    </Layout>
  );
}
