import { useEffect } from "react";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch, useLocation } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import { ServiceDetail } from "./pages/ServiceDetail";
import { getServicePageForPath, servicePath, SITE_ORIGIN } from "./lib/service-pages";

function Router() {
  // make sure to consider if you need authentication for certain routes
  const [location] = useLocation();

  useEffect(() => {
    const service = getServicePageForPath(location);
    const pathname = service ? servicePath(service.id) : location === "/" ? "/" : null;
    const existing = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');

    if (!pathname) {
      existing?.remove();
      return;
    }

    const canonical = existing ?? document.createElement("link");
    canonical.rel = "canonical";
    canonical.href = new URL(pathname, SITE_ORIGIN).href;
    if (!existing) document.head.appendChild(canonical);
  }, [location]);

  // Track page views for GA4 on route changes
  useEffect(() => {
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('config', 'G-RPZVE8MDJS', {
        page_path: location,
        page_title: document.title,
      });
    }
  }, [location]);

  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/services/:id"} component={ServiceDetail} />
      <Route path={"/404"} component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
