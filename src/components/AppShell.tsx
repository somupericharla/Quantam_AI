"use client";

import { useState, useEffect, useCallback } from "react";
import { LayoutDashboard, PanelsLeftBottom, LayoutTemplate, Navigation, PanelLeftOpen, PanelLeftClose } from "lucide-react";
import { toast } from "sonner";

type ViewType = "dashboard" | "truck-management" | "analytics" | "route-planning";

interface NavigationItem {
  id: ViewType;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  path: string;
}

const navigationItems: NavigationItem[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
    path: "/dashboard"
  },
  {
    id: "truck-management",
    label: "Truck Management",
    icon: PanelsLeftBottom,
    path: "/truck-management"
  },
  {
    id: "analytics",
    label: "Analytics & Reporting",
    icon: LayoutTemplate,
    path: "/analytics"
  },
  {
    id: "route-planning",
    label: "Route Planning",
    icon: Navigation,
    path: "/route-planning"
  }
];

export default function AppShell() {
  const [activeView, setActiveView] = useState<ViewType>("dashboard");
  const [navCollapsed, setNavCollapsed] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  // Session validation
  useEffect(() => {
    const validateSession = async () => {
      try {
        const token = localStorage.getItem("jwt");
        if (!token) {
          throw new Error("No token found");
        }
        
        // Lightweight session validation
        const response = await fetch("/api/auth/validate", {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        
        if (!response.ok) {
          throw new Error("Invalid session");
        }
      } catch (error) {
        setIsAuthenticated(false);
        toast.error("Session expired. Please login again.");
        if (typeof window !== "undefined") {
          window.location.href = "/login";
        }
      }
    };

    validateSession();
  }, []);

  // Handle responsive behavior
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth < 768) {
        setNavCollapsed(true);
      }
    };

    if (typeof window !== "undefined") {
      checkMobile();
      window.addEventListener("resize", checkMobile);
      return () => window.removeEventListener("resize", checkMobile);
    }
  }, []);

  // Route sync on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const path = window.location.pathname;
      const matchedItem = navigationItems.find(item => path.startsWith(item.path));
      if (matchedItem) {
        setActiveView(matchedItem.id);
      }
    }
  }, []);

  const handleNavItemClick = useCallback((item: NavigationItem) => {
    setActiveView(item.id);
    if (typeof window !== "undefined") {
      window.history.pushState(null, "", item.path);
    }
    
    // Close mobile nav after selection
    if (isMobile) {
      setNavCollapsed(true);
    }
  }, [isMobile]);

  const handleRoutePlanningClick = useCallback(() => {
    setActiveView("route-planning");
    if (typeof window !== "undefined") {
      window.history.pushState(null, "", "/route-planning");
    }
  }, []);

  const toggleNavigation = useCallback(() => {
    setNavCollapsed(prev => !prev);
  }, []);

  if (!isAuthenticated) {
    return null; // Will redirect in useEffect
  }

  const currentItem = navigationItems.find(item => item.id === activeView);

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left Navigation Rail */}
      <div className={`
        ${navCollapsed ? 'w-16' : 'w-64'} 
        bg-sidebar border-r border-sidebar-border transition-all duration-300 ease-in-out
        ${isMobile ? 'fixed inset-y-0 left-0 z-50' : 'relative'}
        ${isMobile && navCollapsed ? '-translate-x-full' : 'translate-x-0'}
      `}>
        <div className="flex flex-col h-full">
          {/* Navigation Header */}
          <div className="flex items-center justify-between p-4 border-b border-sidebar-border">
            {!navCollapsed && (
              <div className="font-heading text-lg font-semibold text-sidebar-foreground">
                FALQON
              </div>
            )}
            <button
              onClick={toggleNavigation}
              className="p-1.5 rounded-md hover:bg-sidebar-accent transition-colors text-sidebar-foreground"
              aria-label={navCollapsed ? "Expand navigation" : "Collapse navigation"}
            >
              {navCollapsed ? (
                <PanelLeftOpen className="h-5 w-5" />
              ) : (
                <PanelLeftClose className="h-5 w-5" />
              )}
            </button>
          </div>

          {/* Navigation Items */}
          <nav className="flex-1 p-4 space-y-2">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => handleNavItemClick(item)}
                  className={`
                    w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200
                    ${isActive 
                      ? 'bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-md' 
                      : 'text-muted-foreground hover:text-sidebar-foreground hover:bg-sidebar-accent'
                    }
                    ${navCollapsed ? 'justify-center' : 'justify-start'}
                  `}
                  aria-label={item.label}
                  aria-current={isActive ? "page" : undefined}
                >
                  <Icon className={`h-5 w-5 flex-shrink-0 ${isActive ? 'text-primary-foreground' : ''}`} />
                  {!navCollapsed && (
                    <span className="font-medium text-sm">{item.label}</span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Mobile Navigation Overlay */}
      {isMobile && !navCollapsed && (
        <div 
          className="fixed inset-0 bg-black/50 z-40"
          onClick={() => setNavCollapsed(true)}
        />
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="bg-card/50 backdrop-blur-sm border-b border-border px-6 py-4">
          <div className="flex items-center justify-between">
            {/* Mobile Menu Button */}
            {isMobile && (
              <button
                onClick={toggleNavigation}
                className="p-2 rounded-md hover:bg-accent/10 transition-colors text-foreground md:hidden"
                aria-label="Open navigation"
              >
                <PanelLeftOpen className="h-5 w-5" />
              </button>
            )}

            {/* Page Title */}
            <div className="flex items-center gap-4">
              {!isMobile && currentItem && (
                <div className="flex items-center gap-3">
                  <currentItem.icon className="h-6 w-6 text-primary" />
                  <h1 className="text-xl font-semibold text-foreground">
                    {currentItem.label}
                  </h1>
                </div>
              )}
            </div>

            {/* Header Controls */}
            <div className="flex items-center gap-4">
              {/* Route Planning Button */}
              <button
                onClick={handleRoutePlanningClick}
                className="px-4 py-2 bg-gradient-to-r from-primary to-accent text-primary-foreground font-medium rounded-lg hover:scale-105 transition-transform duration-200 shadow-md"
              >
                Route Planning
              </button>

              {/* User Avatar */}
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gradient-to-r from-primary to-accent rounded-full flex items-center justify-center text-primary-foreground font-medium text-sm">
                  JD
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-6 overflow-auto">
          {/* Content Views */}
          {activeView === "dashboard" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-card rounded-lg p-6 border border-border">
                  <h3 className="text-lg font-semibold mb-2">Total Trucks</h3>
                  <p className="text-3xl font-bold text-primary">24</p>
                  <p className="text-sm text-muted-foreground">Active fleet</p>
                </div>
                <div className="bg-card rounded-lg p-6 border border-border">
                  <h3 className="text-lg font-semibold mb-2">Active Routes</h3>
                  <p className="text-3xl font-bold text-accent">12</p>
                  <p className="text-sm text-muted-foreground">Currently running</p>
                </div>
                <div className="bg-card rounded-lg p-6 border border-border">
                  <h3 className="text-lg font-semibold mb-2">Fuel Efficiency</h3>
                  <p className="text-3xl font-bold text-chart-3">8.2 MPG</p>
                  <p className="text-sm text-muted-foreground">Fleet average</p>
                </div>
                <div className="bg-card rounded-lg p-6 border border-border">
                  <h3 className="text-lg font-semibold mb-2">On-Time Delivery</h3>
                  <p className="text-3xl font-bold text-chart-4">94%</p>
                  <p className="text-sm text-muted-foreground">This month</p>
                </div>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-card rounded-lg p-6 border border-border">
                  <h3 className="text-lg font-semibold mb-4">Recent Activity</h3>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                      <div className="w-2 h-2 bg-primary rounded-full"></div>
                      <span className="text-sm">Truck TRK-001 completed route to Chicago</span>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                      <div className="w-2 h-2 bg-accent rounded-full"></div>
                      <span className="text-sm">New route planned for TRK-005</span>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                      <div className="w-2 h-2 bg-chart-3 rounded-full"></div>
                      <span className="text-sm">Maintenance scheduled for TRK-003</span>
                    </div>
                  </div>
                </div>
                
                <div className="bg-card rounded-lg p-6 border border-border">
                  <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <button className="p-4 bg-primary/10 border border-primary/20 rounded-lg hover:bg-primary/20 transition-colors text-center">
                      <span className="text-sm font-medium">Add Truck</span>
                    </button>
                    <button className="p-4 bg-accent/10 border border-accent/20 rounded-lg hover:bg-accent/20 transition-colors text-center">
                      <span className="text-sm font-medium">Plan Route</span>
                    </button>
                    <button className="p-4 bg-chart-3/10 border border-chart-3/20 rounded-lg hover:bg-chart-3/20 transition-colors text-center">
                      <span className="text-sm font-medium">View Reports</span>
                    </button>
                    <button className="p-4 bg-chart-4/10 border border-chart-4/20 rounded-lg hover:bg-chart-4/20 transition-colors text-center">
                      <span className="text-sm font-medium">Fleet Status</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeView === "truck-management" && (
            <div className="space-y-6">
              <div className="bg-card rounded-lg p-6 border border-border">
                <h2 className="text-xl font-semibold mb-4">Truck Management</h2>
                <p className="text-muted-foreground mb-6">Manage your fleet of trucks, maintenance schedules, and vehicle information.</p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {Array.from({ length: 6 }, (_, i) => (
                    <div key={i} className="bg-muted/50 rounded-lg p-4 border border-border">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-semibold">TRK-{String(i + 1).padStart(3, '0')}</h3>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          i % 3 === 0 ? 'bg-chart-3/20 text-chart-3' :
                          i % 3 === 1 ? 'bg-primary/20 text-primary' :
                          'bg-destructive/20 text-destructive'
                        }`}>
                          {i % 3 === 0 ? 'Active' : i % 3 === 1 ? 'In Transit' : 'Maintenance'}
                        </span>
                      </div>
                      <div className="space-y-2 text-sm text-muted-foreground">
                        <div>Model: Freightliner Cascadia</div>
                        <div>Mileage: {(150000 + i * 25000).toLocaleString()} mi</div>
                        <div>Next Service: {new Date(Date.now() + (i + 1) * 7 * 24 * 60 * 60 * 1000).toLocaleDateString()}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeView === "analytics" && (
            <div className="space-y-6">
              <div className="bg-card rounded-lg p-6 border border-border">
                <h2 className="text-xl font-semibold mb-4">Analytics & Reporting</h2>
                <p className="text-muted-foreground mb-6">Comprehensive insights into your fleet performance, costs, and efficiency metrics.</p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-muted/30 rounded-lg p-6 border border-border">
                    <h3 className="text-lg font-semibold mb-4">Performance Metrics</h3>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Average Speed</span>
                        <span className="font-medium">65.2 mph</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Fuel Cost/Mile</span>
                        <span className="font-medium">$0.42</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Driver Utilization</span>
                        <span className="font-medium">87%</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-muted/30 rounded-lg p-6 border border-border">
                    <h3 className="text-lg font-semibold mb-4">Cost Analysis</h3>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Monthly Fuel Cost</span>
                        <span className="font-medium">$24,580</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Maintenance Cost</span>
                        <span className="font-medium">$8,920</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Total Operating Cost</span>
                        <span className="font-medium">$45,200</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeView === "route-planning" && (
            <div className="space-y-6">
              <div className="bg-card rounded-lg p-6 border border-border">
                <h2 className="text-xl font-semibold mb-4">Route Planning</h2>
                <p className="text-muted-foreground mb-6">Optimize routes for maximum efficiency and cost savings.</p>
                
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2">
                    <div className="bg-muted/30 rounded-lg p-6 border border-border h-96 flex items-center justify-center">
                      <div className="text-center">
                        <Navigation className="h-12 w-12 text-primary mx-auto mb-4" />
                        <h3 className="text-lg font-semibold mb-2">Interactive Route Map</h3>
                        <p className="text-muted-foreground">Map integration would be implemented here</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="bg-muted/30 rounded-lg p-4 border border-border">
                      <h4 className="font-semibold mb-3">Active Routes</h4>
                      <div className="space-y-2">
                        {Array.from({ length: 4 }, (_, i) => (
                          <div key={i} className="flex items-center justify-between p-2 bg-background/50 rounded">
                            <span className="text-sm">Route {i + 1}</span>
                            <span className="text-xs text-muted-foreground">{120 + i * 50} mi</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    <button className="w-full px-4 py-3 bg-gradient-to-r from-primary to-accent text-primary-foreground font-medium rounded-lg hover:scale-105 transition-transform duration-200">
                      Plan New Route
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}