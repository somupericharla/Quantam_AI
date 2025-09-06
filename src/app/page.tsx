"use client";

import { useState, useEffect } from "react";
import LandingAndAuth from "@/components/LandingAndAuth";
import AppShell from "@/components/AppShell";
import DashboardSection from "@/components/DashboardSection";
import TruckManagementSection from "@/components/TruckManagementSection";
import AnalyticsSection from "@/components/AnalyticsSection";
import RoutePlanningSection from "@/components/RoutePlanningSection";

type AppView = "landing" | "dashboard" | "truck-management" | "analytics" | "route-planning";

export default function Page() {
  const [currentView, setCurrentView] = useState<AppView>("landing");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkAuthStatus = () => {
      try {
        const token = localStorage.getItem("auth-token") || localStorage.getItem("jwt");
        if (token) {
          setIsAuthenticated(true);
          // Set default authenticated view
          const path = window.location.pathname;
          if (path.includes("/truck-management")) {
            setCurrentView("truck-management");
          } else if (path.includes("/analytics")) {
            setCurrentView("analytics");
          } else if (path.includes("/route-planning")) {
            setCurrentView("route-planning");
          } else {
            setCurrentView("dashboard");
          }
        } else {
          setIsAuthenticated(false);
          setCurrentView("landing");
        }
      } catch (error) {
        setIsAuthenticated(false);
        setCurrentView("landing");
      } finally {
        setIsLoading(false);
      }
    };

    checkAuthStatus();

    // Listen for storage changes (login from other tabs)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "auth-token" || e.key === "jwt") {
        checkAuthStatus();
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const handleLogin = () => {
    setIsAuthenticated(true);
    setCurrentView("dashboard");
  };

  const handleViewChange = (view: AppView) => {
    setCurrentView(view);
  };

  const handleLogout = () => {
    localStorage.removeItem("auth-token");
    localStorage.removeItem("jwt");
    setIsAuthenticated(false);
    setCurrentView("landing");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-background via-background to-card">
        <LandingAndAuth onDirectLogin={handleLogin} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="flex h-screen">
        {/* Navigation Sidebar */}
        <div className="w-64 bg-sidebar border-r border-sidebar-border flex-shrink-0">
          <div className="flex flex-col h-full">
            {/* Logo/Brand */}
            <div className="p-6 border-b border-sidebar-border">
              <h1 className="text-xl font-heading font-bold text-sidebar-foreground">
                FALQON
              </h1>
              <p className="text-sm text-muted-foreground">Fleet Management</p>
            </div>

            {/* Navigation Items */}
            <nav className="flex-1 p-4 space-y-2">
              <button
                onClick={() => handleViewChange("dashboard")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-all duration-200 ${
                  currentView === "dashboard"
                    ? "bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-md"
                    : "text-muted-foreground hover:text-sidebar-foreground hover:bg-sidebar-accent"
                }`}
              >
                Dashboard
              </button>
              
              <button
                onClick={() => handleViewChange("truck-management")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-all duration-200 ${
                  currentView === "truck-management"
                    ? "bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-md"
                    : "text-muted-foreground hover:text-sidebar-foreground hover:bg-sidebar-accent"
                }`}
              >
                Truck Management
              </button>
              
              <button
                onClick={() => handleViewChange("analytics")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-all duration-200 ${
                  currentView === "analytics"
                    ? "bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-md"
                    : "text-muted-foreground hover:text-sidebar-foreground hover:bg-sidebar-accent"
                }`}
              >
                Analytics & Reporting
              </button>
              
              <button
                onClick={() => handleViewChange("route-planning")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-all duration-200 ${
                  currentView === "route-planning"
                    ? "bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-md"
                    : "text-muted-foreground hover:text-sidebar-foreground hover:bg-sidebar-accent"
                }`}
              >
                Route Planning
              </button>
            </nav>

            {/* User Section */}
            <div className="p-4 border-t border-sidebar-border">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 bg-gradient-to-r from-primary to-accent rounded-full flex items-center justify-center text-primary-foreground font-medium text-sm">
                  JD
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-sidebar-foreground truncate">
                    John Doe
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Fleet Manager
                  </p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="w-full px-3 py-2 text-sm text-muted-foreground hover:text-sidebar-foreground hover:bg-sidebar-accent rounded-md transition-colors"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Header */}
          <header className="bg-card/50 backdrop-blur-sm border-b border-border px-6 py-4 flex-shrink-0">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-foreground">
                  {currentView === "dashboard" && "Fleet Dashboard"}
                  {currentView === "truck-management" && "Truck Management"}
                  {currentView === "analytics" && "Analytics & Reporting"}
                  {currentView === "route-planning" && "Route Planning"}
                </h2>
              </div>

              {/* Quick Route Planning Button */}
              {currentView !== "route-planning" && (
                <button
                  onClick={() => handleViewChange("route-planning")}
                  className="px-4 py-2 bg-gradient-to-r from-primary to-accent text-primary-foreground font-medium rounded-lg hover:scale-105 transition-transform duration-200 shadow-md"
                >
                  Route Planning
                </button>
              )}
            </div>
          </header>

          {/* Content Area */}
          <main className="flex-1 p-6 overflow-auto bg-background">
            <div className="max-w-7xl mx-auto">
              {currentView === "dashboard" && <DashboardSection />}
              {currentView === "truck-management" && <TruckManagementSection />}
              {currentView === "analytics" && <AnalyticsSection />}
              {currentView === "route-planning" && <RoutePlanningSection />}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}