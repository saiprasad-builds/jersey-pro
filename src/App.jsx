import { lazy, Suspense } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";

const Home = lazy(() => import("./pages/Home"));
const Customize = lazy(() => import("./pages/Customize"));
const Shop = lazy(() => import("./pages/Shop"));
const Contact = lazy(() => import("./pages/Contact"));

export default function App() {
  return (
    <Router>
      <Navbar />
      <Suspense fallback={<main className="route-loading" role="status">Loading page...</main>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/builder" element={<Customize />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/contact" element={<Contact />} />
        </Routes>
      </Suspense>
    </Router>
  );
}
