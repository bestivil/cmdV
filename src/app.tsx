import React, {
  useDeferredValue,
  useEffect,
  useState,
  useTransition,
} from "react";
import * as ReactDOM from "react-dom/client";

import { ThemeProvider } from "@/components/themes/theme-provider";
import { ExampleHandler } from "./modules/exampleHandler";
import Home from "./components/fe/main";
import { HashRouter, Routes, Route } from "react-router-dom";

const App = () => {
  const [data, setData] = useState<string | null>(null);

  useEffect(() => {
    ExampleHandler.sampleFunction().then((value) => setData(value));
  }, []);

  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
      <Home />
    </ThemeProvider>
  );
};

function render() {
  const root = ReactDOM.createRoot(document.getElementById("app"));
  root.render(
    <HashRouter>
      <Routes>
        <Route path="/" element={<App />} />
      </Routes>
    </HashRouter>
  );
}

render();
