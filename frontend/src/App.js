import "./App.css";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Dashboard from "./components/Dashboard/Dashboard";
import Explorer from "./components/Explorer/Explorer";
import ModelObservation from "./components/ModelObservation/ModelObservation";
import Analytics from "./components/Analytics/Analytics";
import DataCatalog from "./components/DataCatalog/DataCatalog";
import Chatbot from "./components/Chatbot/Chatbot";
  
function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/explorer" element={<Explorer />} />
        <Route path="/observations" element={<Navigate to="/explorer" replace />} />
        <Route path="/comparison" element={<ModelObservation />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/data" element={<DataCatalog />} />
        <Route path="/docs" element={<DataCatalog />} />
        {/* Redirect removed pages to dashboard */}
        <Route path="/alerts" element={<Navigate to="/" replace />} />
        <Route path="/about" element={<Navigate to="/" replace />} />
        {/* Legacy route aliases for backward compatibility */}
        <Route path="/simulation" element={<Explorer />} />
        <Route path="/scada" element={<Navigate to="/explorer" replace />} />
        <Route path="/predictions" element={<ModelObservation />} />
        <Route path="/anomalies" element={<Navigate to="/" replace />} />
        <Route path="/reports" element={<Analytics />} />
        <Route path="/assets" element={<DataCatalog />} />
      </Routes>
      {/* Floating OceanAI Copilot with full app & route context */}
      <Chatbot />
    </Router>
  );
}

export default App;
