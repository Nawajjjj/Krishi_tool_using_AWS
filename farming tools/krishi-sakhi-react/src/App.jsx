import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Equipment from "./pages/Equipment";
import ListEquipment from "./pages/ListEquipment";
import Chatbot from "./pages/Chatbot";
import "./style.css";

function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/equipment" element={<Equipment />} />
          <Route path="/list-equipment" element={<ListEquipment />} />
          <Route path="/chatbot" element={<Chatbot />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;
