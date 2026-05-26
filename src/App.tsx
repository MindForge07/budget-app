import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Records from "./pages/Records";
import Stats from "./pages/Stats";
import Settings from "./pages/Settings";
import BillImport from "./pages/BillImport";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/import" element={<BillImport />} />
        <Route path="*" element={
          <Layout>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/records" element={<Records />} />
              <Route path="/stats" element={<Stats />} />
              <Route path="/settings" element={<Settings />} />
            </Routes>
          </Layout>
        } />
      </Routes>
    </Router>
  );
}
