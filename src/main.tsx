import { createRoot } from "react-dom/client";
import "./wallet-polyfill"; // Apply React polyfill before any components load
import App from "./App.tsx";
import "./index.css";
import "./wallet-button-styles.css"; // Custom styling for wallet button using ::part() selectors

createRoot(document.getElementById("root")!).render(<App />);
