"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { 
  LayoutDashboard, 
  Route, 
  Navigation, 
  ChartColumnBig, 
  CircleSmall, 
  Waypoints,
  PanelTopOpen 
} from 'lucide-react';
import { toast } from 'sonner';

interface KPIData {
  totalPickups: number;
  activeRoutes: number;
  roi: number;
}

interface TripData {
  id: string;
  vehicleName: string;
  distanceCovered: number;
  date: string;
}

interface VehicleStatus {
  id: string;
  name: string;
  status: 'active' | 'idle' | 'maintenance';
  eta: string;
  isFollowing: boolean;
}

interface RouteData {
  id: string;
  coordinates: Array<[number, number]>;
  type: 'classical' | 'quantum';
}

interface OptimizationMetric {
  metric: string;
  classical: number;
  quantum: number;
  improvement: number;
}

interface EfficiencyData {
  distanceOptimization: { value: number; trend: number[] };
  fuelSavings: { value: number; trend: number[] };
  capacityUtilization: { value: number; trend: number[] };
}

export default function DashboardSection() {
  const [kpiData, setKpiData] = useState<KPIData | null>(null);
  const [kpiLoading, setKpiLoading] = useState(true);
  const [kpiError, setKpiError] = useState<string | null>(null);
  const [expandedKPI, setExpandedKPI] = useState<string | null>(null);

  const [routeData, setRouteData] = useState<RouteData | null>(null);
  const [routeLoading, setRouteLoading] = useState(true);
  const [routeType, setRouteType] = useState<'classical' | 'quantum'>('classical');

  const [tripData, setTripData] = useState<TripData[]>([]);
  const [tripLoading, setTripLoading] = useState(true);
  const [expandedTrip, setExpandedTrip] = useState<string | null>(null);

  const [vehicleData, setVehicleData] = useState<VehicleStatus[]>([]);
  const [vehicleLoading, setVehicleLoading] = useState(true);
  const [liveUpdatesActive, setLiveUpdatesActive] = useState(false);

  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [playbackActive, setPlaybackActive] = useState(false);
  const [playbackProgress, setPlaybackProgress] = useState(0);

  const [optimizationData, setOptimizationData] = useState<OptimizationMetric[]>([]);
  const [optimizationLoading, setOptimizationLoading] = useState(true);
  const [sortColumn, setSortColumn] = useState<string>('metric');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  const [efficiencyData, setEfficiencyData] = useState<EfficiencyData | null>(null);
  const [efficiencyLoading, setEfficiencyLoading] = useState(true);
  const [expandedEfficiency, setExpandedEfficiency] = useState<string | null>(null);

  // Fetch KPI data
  const fetchKPIData = useCallback(async () => {
    try {
      setKpiLoading(true);
      setKpiError(null);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const mockData: KPIData = {
        totalPickups: 1247,
        activeRoutes: 23,
        roi: 34.2
      };
      
      setKpiData(mockData);
    } catch (error) {
      setKpiError('Failed to load KPI data');
      toast.error('Failed to load KPI data');
    } finally {
      setKpiLoading(false);
    }
  }, []);

  // Fetch route data
  const fetchRouteData = useCallback(async () => {
    try {
      setRouteLoading(true);
      
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const mockRoute: RouteData = {
        id: 'route-001',
        coordinates: [
          [-74.006, 40.7128],
          [-74.0059, 40.7614],
          [-73.9352, 40.7505],
          [-73.9441, 40.8176]
        ],
        type: routeType
      };
      
      setRouteData(mockRoute);
    } catch (error) {
      toast.error('Failed to load route data');
    } finally {
      setRouteLoading(false);
    }
  }, [routeType]);

  // Fetch trip data
  const fetchTripData = useCallback(async () => {
    try {
      setTripLoading(true);
      
      await new Promise(resolve => setTimeout(resolve, 600));
      
      const mockTrips: TripData[] = [
        { id: '1', vehicleName: 'Truck A-101', distanceCovered: 245.3, date: '2024-01-15' },
        { id: '2', vehicleName: 'Truck B-203', distanceCovered: 189.7, date: '2024-01-15' },
        { id: '3', vehicleName: 'Truck C-305', distanceCovered: 312.1, date: '2024-01-14' }
      ];
      
      setTripData(mockTrips);
    } catch (error) {
      toast.error('Failed to load trip data');
    } finally {
      setTripLoading(false);
    }
  }, []);

  // Fetch vehicle status
  const fetchVehicleData = useCallback(async () => {
    try {
      setVehicleLoading(true);
      
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const mockVehicles: VehicleStatus[] = [
        { id: '1', name: 'Truck A-101', status: 'active', eta: '14:30', isFollowing: false },
        { id: '2', name: 'Truck B-203', status: 'active', eta: '15:45', isFollowing: true },
        { id: '3', name: 'Truck C-305', status: 'idle', eta: 'N/A', isFollowing: false }
      ];
      
      setVehicleData(mockVehicles);
    } catch (error) {
      toast.error('Failed to load vehicle data');
    } finally {
      setVehicleLoading(false);
    }
  }, []);

  // Fetch optimization data
  const fetchOptimizationData = useCallback(async () => {
    try {
      setOptimizationLoading(true);
      
      await new Promise(resolve => setTimeout(resolve, 700));
      
      const mockOptimization: OptimizationMetric[] = [
        { metric: 'Route Distance', classical: 1245.6, quantum: 987.3, improvement: 20.7 },
        { metric: 'Fuel Consumption', classical: 156.8, quantum: 124.2, improvement: 20.8 },
        { metric: 'Travel Time', classical: 8.5, quantum: 6.9, improvement: 18.8 }
      ];
      
      setOptimizationData(mockOptimization);
    } catch (error) {
      toast.error('Failed to load optimization data');
    } finally {
      setOptimizationLoading(false);
    }
  }, []);

  // Fetch efficiency data
  const fetchEfficiencyData = useCallback(async () => {
    try {
      setEfficiencyLoading(true);
      
      await new Promise(resolve => setTimeout(resolve, 600));
      
      const mockEfficiency: EfficiencyData = {
        distanceOptimization: {
          value: 23.4,
          trend: [18, 22, 25, 21, 23, 26, 24]
        },
        fuelSavings: {
          value: 18.7,
          trend: [15, 17, 19, 16, 18, 20, 19]
        },
        capacityUtilization: {
          value: 87.3,
          trend: [82, 85, 88, 84, 87, 89, 87]
        }
      };
      
      setEfficiencyData(mockEfficiency);
    } catch (error) {
      toast.error('Failed to load efficiency data');
    } finally {
      setEfficiencyLoading(false);
    }
  }, []);

  // Initialize data
  useEffect(() => {
    fetchKPIData();
    fetchRouteData();
    fetchTripData();
    fetchVehicleData();
    fetchOptimizationData();
    fetchEfficiencyData();
  }, [fetchKPIData, fetchRouteData, fetchTripData, fetchVehicleData, fetchOptimizationData, fetchEfficiencyData]);

  // Live updates simulation
  useEffect(() => {
    if (!liveUpdatesActive) return;

    const interval = setInterval(() => {
      setVehicleData(prev => prev.map(vehicle => ({
        ...vehicle,
        eta: `${Math.floor(Math.random() * 24)}:${Math.floor(Math.random() * 60).toString().padStart(2, '0')}`
      })));
    }, 3000);

    return () => clearInterval(interval);
  }, [liveUpdatesActive]);

  // Playback simulation
  useEffect(() => {
    if (!playbackActive) return;

    const interval = setInterval(() => {
      setPlaybackProgress(prev => {
        const next = prev + 1;
        if (next >= 100) {
          setPlaybackActive(false);
          return 0;
        }
        return next;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [playbackActive]);

  const handleKPIExpand = (kpi: string) => {
    setExpandedKPI(kpi);
  };

  const handleTripExpand = (tripId: string) => {
    setExpandedTrip(expandedTrip === tripId ? null : tripId);
  };

  const handleVehicleFollow = (vehicleId: string) => {
    setVehicleData(prev => prev.map(vehicle => 
      vehicle.id === vehicleId 
        ? { ...vehicle, isFollowing: !vehicle.isFollowing }
        : vehicle
    ));
    
    if (!liveUpdatesActive) {
      setLiveUpdatesActive(true);
      toast.success('Live updates connected');
    }
  };

  const handleRouteTypeToggle = () => {
    setRouteType(prev => prev === 'classical' ? 'quantum' : 'classical');
  };

  const handlePlaybackToggle = () => {
    setPlaybackActive(!playbackActive);
    if (!playbackActive) {
      setPlaybackProgress(0);
    }
  };

  const handleSort = (column: string) => {
    if (sortColumn === column) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
  };

  const sortedOptimizationData = [...optimizationData].sort((a, b) => {
    const aVal = sortColumn === 'metric' ? a.metric : a[sortColumn as keyof OptimizationMetric];
    const bVal = sortColumn === 'metric' ? b.metric : b[sortColumn as keyof OptimizationMetric];
    
    if (typeof aVal === 'string' && typeof bVal === 'string') {
      return sortDirection === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
    }
    
    const aNum = Number(aVal);
    const bNum = Number(bVal);
    return sortDirection === 'asc' ? aNum - bNum : bNum - aNum;
  });

  const handleExportCSV = () => {
    const csvContent = [
      ['Metric', 'Classical', 'Quantum', 'Improvement (%)'],
      ...optimizationData.map(row => [row.metric, row.classical, row.quantum, row.improvement])
    ].map(row => row.join(',')).join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'optimization-metrics.csv';
    a.click();
    window.URL.revokeObjectURL(url);
    
    toast.success('CSV exported successfully');
  };

  const simulateLiveUpdate = () => {
    setVehicleData(prev => prev.map(vehicle => ({
      ...vehicle,
      status: Math.random() > 0.7 ? 'active' : vehicle.status,
      eta: `${Math.floor(Math.random() * 24)}:${Math.floor(Math.random() * 60).toString().padStart(2, '0')}`
    })));
    toast.success('Live update simulated');
  };

  const navigateToRoutePlanning = () => {
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', '/route-planning');
      toast.success('Navigating to Route Planning');
    }
  };

  const renderSparkline = (data: number[]) => {
    const max = Math.max(...data);
    const min = Math.min(...data);
    const range = max - min;
    
    return (
      <div className="flex items-end h-8 gap-0.5">
        {data.map((value, index) => (
          <div
            key={index}
            className="bg-primary w-1 rounded-sm"
            style={{
              height: `${range === 0 ? 50 : ((value - min) / range) * 100}%`
            }}
          />
        ))}
      </div>
    );
  };

  return (
    <TooltipProvider>
      <div className="space-y-6">
        {/* Header with Route Planning Button */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-heading font-bold text-foreground">Fleet Dashboard</h1>
            <p className="text-muted-foreground mt-1">Monitor your fleet operations and performance</p>
          </div>
          <Button 
            onClick={navigateToRoutePlanning}
            className="bg-gradient-to-r from-primary to-accent text-primary-foreground hover:opacity-90"
          >
            <Route className="h-4 w-4 mr-2" />
            Route Planning
          </Button>
        </div>

        {/* KPI Cards Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Total Pickups */}
          <Card className="bg-card border-border hover:shadow-lg transition-all duration-200 cursor-pointer" 
                onClick={() => handleKPIExpand('pickups')}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Pickups</CardTitle>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="h-4 w-4 rounded-full bg-muted flex items-center justify-center">
                    <span className="text-xs text-muted-foreground">?</span>
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Total number of completed pickups this month</p>
                </TooltipContent>
              </Tooltip>
            </CardHeader>
            <CardContent>
              {kpiLoading ? (
                <Skeleton className="h-8 w-20 mb-2" />
              ) : kpiError ? (
                <div className="text-destructive text-sm">Error loading data</div>
              ) : (
                <>
                  <div className="text-2xl font-bold text-foreground">{kpiData?.totalPickups.toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground">+12% from last month</p>
                </>
              )}
            </CardContent>
          </Card>

          {/* Active Routes */}
          <Card className="bg-card border-border hover:shadow-lg transition-all duration-200 cursor-pointer"
                onClick={() => handleKPIExpand('routes')}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Active Routes</CardTitle>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="h-4 w-4 rounded-full bg-muted flex items-center justify-center">
                    <span className="text-xs text-muted-foreground">?</span>
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Number of routes currently in progress</p>
                </TooltipContent>
              </Tooltip>
            </CardHeader>
            <CardContent>
              {kpiLoading ? (
                <Skeleton className="h-8 w-16 mb-2" />
              ) : kpiError ? (
                <div className="text-destructive text-sm">Error loading data</div>
              ) : (
                <>
                  <div className="text-2xl font-bold text-foreground">{kpiData?.activeRoutes}</div>
                  <p className="text-xs text-muted-foreground">3 pending dispatch</p>
                </>
              )}
            </CardContent>
          </Card>

          {/* ROI */}
          <Card className="bg-card border-border hover:shadow-lg transition-all duration-200 cursor-pointer"
                onClick={() => handleKPIExpand('roi')}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">ROI</CardTitle>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="h-4 w-4 rounded-full bg-muted flex items-center justify-center">
                    <span className="text-xs text-muted-foreground">?</span>
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Return on Investment for fleet operations</p>
                </TooltipContent>
              </Tooltip>
            </CardHeader>
            <CardContent>
              {kpiLoading ? (
                <Skeleton className="h-8 w-16 mb-2" />
              ) : kpiError ? (
                <div className="text-destructive text-sm">Error loading data</div>
              ) : (
                <>
                  <div className="text-2xl font-bold text-foreground">{kpiData?.roi}%</div>
                  <p className="text-xs text-muted-foreground">+5.2% improvement</p>
                </>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Fleet View Map */}
        <Card className="bg-card border-border">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Navigation className="h-5 w-5 text-primary" />
              Fleet View
            </CardTitle>
            <div className="flex items-center gap-2">
              <Badge variant={routeType === 'classical' ? 'default' : 'secondary'}>
                {routeType === 'classical' ? 'Classical' : 'Quantum'}
              </Badge>
              <Button variant="outline" size="sm" onClick={handleRouteTypeToggle}>
                Toggle View
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {routeLoading ? (
              <Skeleton className="h-80 w-full" />
            ) : (
              <div className="h-80 bg-muted rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <div className={`w-full h-full rounded-lg flex items-center justify-center ${
                    routeType === 'quantum' 
                      ? 'bg-gradient-to-br from-primary/20 to-accent/20' 
                      : 'bg-muted-foreground/10'
                  }`}>
                    <div className="text-center">
                      <Route className={`h-16 w-16 mx-auto mb-4 ${
                        routeType === 'quantum' ? 'text-primary' : 'text-muted-foreground'
                      }`} />
                      <p className="text-muted-foreground">
                        {routeType === 'quantum' ? 'Quantum Route Visualization' : 'Classical Route Display'}
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">
                        Latest route: {routeData?.coordinates.length} waypoints
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Tables Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Last Trip Table */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <LayoutDashboard className="h-5 w-5 text-primary" />
                Last Trip
              </CardTitle>
            </CardHeader>
            <CardContent>
              {tripLoading ? (
                <div className="space-y-2">
                  {[...Array(3)].map((_, i) => (
                    <Skeleton key={i} className="h-12 w-full" />
                  ))}
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Vehicle Name</TableHead>
                      <TableHead>Distance (km)</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {tripData.map((trip) => (
                      <React.Fragment key={trip.id}>
                        <TableRow 
                          className="cursor-pointer hover:bg-muted/50"
                          onClick={() => handleTripExpand(trip.id)}
                        >
                          <TableCell className="font-medium">{trip.vehicleName}</TableCell>
                          <TableCell>{trip.distanceCovered}</TableCell>
                          <TableCell>{new Date(trip.date).toLocaleDateString()}</TableCell>
                          <TableCell>
                            <Button variant="ghost" size="sm">
                              <PanelTopOpen className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                        {expandedTrip === trip.id && (
                          <TableRow>
                            <TableCell colSpan={4} className="bg-muted/30 p-4">
                              <div className="space-y-2">
                                <p className="text-sm"><strong>Trip Details:</strong></p>
                                <p className="text-sm">Start: 08:30 AM</p>
                                <p className="text-sm">End: 04:45 PM</p>
                                <p className="text-sm">Fuel Used: 45.2L</p>
                                <p className="text-sm">Stops: 12</p>
                              </div>
                            </TableCell>
                          </TableRow>
                        )}
                      </React.Fragment>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>

          {/* Vehicle Tracking Table */}
          <Card className="bg-card border-border">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Waypoints className="h-5 w-5 text-primary" />
                Vehicle Tracking
              </CardTitle>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={simulateLiveUpdate}>
                  Simulate Update
                </Button>
                <Badge variant={liveUpdatesActive ? 'default' : 'secondary'}>
                  {liveUpdatesActive ? 'Live' : 'Offline'}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              {vehicleLoading ? (
                <div className="space-y-2">
                  {[...Array(3)].map((_, i) => (
                    <Skeleton key={i} className="h-12 w-full" />
                  ))}
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Vehicle</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>ETA</TableHead>
                      <TableHead></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {vehicleData.map((vehicle) => (
                      <TableRow key={vehicle.id}>
                        <TableCell className="font-medium">{vehicle.name}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <CircleSmall className={`h-4 w-4 ${
                              vehicle.status === 'active' ? 'text-green-500' :
                              vehicle.status === 'idle' ? 'text-yellow-500' :
                              'text-red-500'
                            }`} />
                            <span className="capitalize">{vehicle.status}</span>
                          </div>
                        </TableCell>
                        <TableCell>{vehicle.eta}</TableCell>
                        <TableCell>
                          <Button 
                            variant={vehicle.isFollowing ? 'default' : 'outline'} 
                            size="sm"
                            onClick={() => handleVehicleFollow(vehicle.id)}
                          >
                            {vehicle.isFollowing ? 'Following' : 'Follow'}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Fleet Route Monitor */}
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Route className="h-5 w-5 text-primary" />
              Fleet Route Monitor
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Controls */}
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <label htmlFor="date-picker" className="text-sm font-medium">Date:</label>
                <Input
                  id="date-picker"
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-auto"
                />
              </div>
              
              <div className="flex items-center gap-2">
                <label className="text-sm font-medium">View:</label>
                <Select value={routeType} onValueChange={(value: 'classical' | 'quantum') => setRouteType(value)}>
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="classical">Classical</SelectItem>
                    <SelectItem value="quantum">Quantum</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant={playbackActive ? 'default' : 'outline'}
                  size="sm"
                  onClick={handlePlaybackToggle}
                >
                  {playbackActive ? 'Pause' : 'Play'}
                </Button>
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <div className="flex-1 bg-muted rounded-full h-2">
                    <div 
                      className="bg-primary h-2 rounded-full transition-all duration-200"
                      style={{ width: `${playbackProgress}%` }}
                    />
                  </div>
                  <span className="text-xs text-muted-foreground min-w-0">{playbackProgress}%</span>
                </div>
              </div>
            </div>

            {/* Optimization Metrics Table */}
            <div>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">Optimized Matrices</h3>
                <Button variant="outline" size="sm" onClick={handleExportCSV}>
                  Export CSV
                </Button>
              </div>
              
              {optimizationLoading ? (
                <div className="space-y-2">
                  {[...Array(3)].map((_, i) => (
                    <Skeleton key={i} className="h-12 w-full" />
                  ))}
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead 
                        className="cursor-pointer hover:bg-muted/50"
                        onClick={() => handleSort('metric')}
                      >
                        Metric {sortColumn === 'metric' && (sortDirection === 'asc' ? '↑' : '↓')}
                      </TableHead>
                      <TableHead 
                        className="cursor-pointer hover:bg-muted/50"
                        onClick={() => handleSort('classical')}
                      >
                        Classical {sortColumn === 'classical' && (sortDirection === 'asc' ? '↑' : '↓')}
                      </TableHead>
                      <TableHead 
                        className="cursor-pointer hover:bg-muted/50"
                        onClick={() => handleSort('quantum')}
                      >
                        Quantum {sortColumn === 'quantum' && (sortDirection === 'asc' ? '↑' : '↓')}
                      </TableHead>
                      <TableHead 
                        className="cursor-pointer hover:bg-muted/50"
                        onClick={() => handleSort('improvement')}
                      >
                        Improvement (%) {sortColumn === 'improvement' && (sortDirection === 'asc' ? '↑' : '↓')}
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sortedOptimizationData.map((row, index) => (
                      <TableRow key={index}>
                        <TableCell className="font-medium">{row.metric}</TableCell>
                        <TableCell>{row.classical.toLocaleString()}</TableCell>
                        <TableCell>{row.quantum.toLocaleString()}</TableCell>
                        <TableCell>
                          <Badge variant="default" className="bg-green-500/20 text-green-400">
                            +{row.improvement}%
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Cost & Efficiency Overview */}
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ChartColumnBig className="h-5 w-5 text-primary" />
              Cost & Efficiency Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            {efficiencyLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[...Array(3)].map((_, i) => (
                  <Skeleton key={i} className="h-24 w-full" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Distance Optimization */}
                <div 
                  className="p-4 border border-border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors"
                  onClick={() => setExpandedEfficiency(expandedEfficiency === 'distance' ? null : 'distance')}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h4 className="font-medium text-sm text-muted-foreground">Distance Optimization</h4>
                      <p className="text-2xl font-bold text-foreground">{efficiencyData?.distanceOptimization.value}%</p>
                    </div>
                    <div className="w-16">
                      {renderSparkline(efficiencyData?.distanceOptimization.trend || [])}
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-green-500">+2.3% this week</span>
                    <PanelTopOpen className="h-4 w-4 text-muted-foreground" />
                  </div>
                </div>

                {/* Fuel Savings */}
                <div 
                  className="p-4 border border-border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors"
                  onClick={() => setExpandedEfficiency(expandedEfficiency === 'fuel' ? null : 'fuel')}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h4 className="font-medium text-sm text-muted-foreground">Fuel Savings</h4>
                      <p className="text-2xl font-bold text-foreground">{efficiencyData?.fuelSavings.value}%</p>
                    </div>
                    <div className="w-16">
                      {renderSparkline(efficiencyData?.fuelSavings.trend || [])}
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-green-500">+1.8% this week</span>
                    <PanelTopOpen className="h-4 w-4 text-muted-foreground" />
                  </div>
                </div>

                {/* Capacity Utilization */}
                <div 
                  className="p-4 border border-border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors"
                  onClick={() => setExpandedEfficiency(expandedEfficiency === 'capacity' ? null : 'capacity')}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h4 className="font-medium text-sm text-muted-foreground">Capacity Utilization</h4>
                      <p className="text-2xl font-bold text-foreground">{efficiencyData?.capacityUtilization.value}%</p>
                    </div>
                    <div className="w-16">
                      {renderSparkline(efficiencyData?.capacityUtilization.trend || [])}
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-green-500">+0.5% this week</span>
                    <PanelTopOpen className="h-4 w-4 text-muted-foreground" />
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* KPI Expansion Dialog */}
        <Dialog open={!!expandedKPI} onOpenChange={() => setExpandedKPI(null)}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>
                {expandedKPI === 'pickups' && 'Total Pickups Details'}
                {expandedKPI === 'routes' && 'Active Routes Details'}
                {expandedKPI === 'roi' && 'ROI Details'}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              {expandedKPI === 'pickups' && (
                <>
                  <div className="text-3xl font-bold text-primary">{kpiData?.totalPickups.toLocaleString()}</div>
                  <div className="space-y-2 text-sm">
                    <p>This Month: {kpiData?.totalPickups.toLocaleString()}</p>
                    <p>Last Month: {((kpiData?.totalPickups || 0) / 1.12).toFixed(0)}</p>
                    <p>Growth: +12% month-over-month</p>
                    <p>Target: 1,500 pickups</p>
                  </div>
                </>
              )}
              {expandedKPI === 'routes' && (
                <>
                  <div className="text-3xl font-bold text-primary">{kpiData?.activeRoutes}</div>
                  <div className="space-y-2 text-sm">
                    <p>Currently Active: {kpiData?.activeRoutes}</p>
                    <p>Pending Dispatch: 3</p>
                    <p>Completed Today: 12</p>
                    <p>Average Duration: 6.5 hours</p>
                  </div>
                </>
              )}
              {expandedKPI === 'roi' && (
                <>
                  <div className="text-3xl font-bold text-primary">{kpiData?.roi}%</div>
                  <div className="space-y-2 text-sm">
                    <p>Current ROI: {kpiData?.roi}%</p>
                    <p>Industry Average: 28.4%</p>
                    <p>Improvement: +5.2% vs last quarter</p>
                    <p>Target: 40%</p>
                  </div>
                </>
              )}
            </div>
          </DialogContent>
        </Dialog>

        {/* Efficiency Details Dialog */}
        <Dialog open={!!expandedEfficiency} onOpenChange={() => setExpandedEfficiency(null)}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>
                {expandedEfficiency === 'distance' && 'Distance Optimization - Last 30 Days'}
                {expandedEfficiency === 'fuel' && 'Fuel Savings - Last 30 Days'}
                {expandedEfficiency === 'capacity' && 'Capacity Utilization - Last 30 Days'}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="h-32 bg-muted rounded-lg flex items-center justify-center">
                <p className="text-muted-foreground">30-day trend visualization</p>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Average</p>
                  <p className="font-semibold">
                    {expandedEfficiency === 'distance' && `${efficiencyData?.distanceOptimization.value}%`}
                    {expandedEfficiency === 'fuel' && `${efficiencyData?.fuelSavings.value}%`}
                    {expandedEfficiency === 'capacity' && `${efficiencyData?.capacityUtilization.value}%`}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Best Day</p>
                  <p className="font-semibold">
                    {expandedEfficiency === 'distance' && '26.1%'}
                    {expandedEfficiency === 'fuel' && '20.3%'}
                    {expandedEfficiency === 'capacity' && '89.4%'}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Worst Day</p>
                  <p className="font-semibold">
                    {expandedEfficiency === 'distance' && '18.2%'}
                    {expandedEfficiency === 'fuel' && '15.1%'}
                    {expandedEfficiency === 'capacity' && '82.7%'}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Trend</p>
                  <p className="font-semibold text-green-500">↗ Improving</p>
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </TooltipProvider>
  );
}