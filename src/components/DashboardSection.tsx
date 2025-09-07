"use client";

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { 
  Truck, 
  MapPin, 
  DollarSign, 
  TrendingUp, 
  Fuel, 
  Package, 
  Route,
  Calendar,
  BarChart3,
  Activity,
  Timer,
  Target
} from 'lucide-react';

export const FleetDashboard = () => {
  const [selectedDate, setSelectedDate] = useState("2024-01-15");
  const [routeType, setRouteType] = useState("quantum");

  // Mock data
  const monthlyOverview = {
    totalPickups: 1247,
    activeRoutes: 23,
    roi: 287000
  };

  const lastTrips = [
    { vehicle: "FALQ-001", distance: "342 km" },
    { vehicle: "FALQ-007", distance: "289 km" },
    { vehicle: "FALQ-015", distance: "451 km" },
    { vehicle: "FALQ-003", distance: "198 km" }
  ];

  const activeVehicles = [
    { vehicle: "FALQ-002", status: "In Transit", location: "Highway 401" },
    { vehicle: "FALQ-009", status: "Loading", location: "Warehouse C" },
    { vehicle: "FALQ-011", status: "In Transit", location: "Downtown Core" },
    { vehicle: "FALQ-018", status: "Delivering", location: "Industrial Zone" }
  ];

  const kpiData = {
    distanceOptimization: { quantum: 285, baseline: 425, improvement: 33 },
    fuelSavings: { quantum: 42, baseline: 67, improvement: 37 },
    capacityUtilization: { quantum: 87, baseline: 72, improvement: 21 }
  };

  const routeComparison = [
    {
      metric: "Total Distance",
      classical: "1,247 km",
      quantum: "832 km",
      improvement: "33.2% reduction"
    },
    {
      metric: "Travel Time",
      classical: "18.5 hours",
      quantum: "12.8 hours",
      improvement: "30.8% faster"
    },
    {
      metric: "Fuel Cost",
      classical: "$2,340",
      quantum: "$1,580",
      improvement: "$760 saved"
    },
    {
      metric: "CO₂ Emissions",
      classical: "847 kg",
      quantum: "572 kg",
      improvement: "32.5% reduction"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            FALQON Fleet Dashboard
          </h1>
          <p className="text-slate-400 mt-1">Quantum-optimized fleet management system</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="bg-green-500/10 text-green-400 border-green-500/20">
            <Activity className="w-3 h-3 mr-1" />
            System Online
          </Badge>
        </div>
      </div>

      {/* Monthly Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-gradient-to-br from-blue-900/50 to-blue-800/50 border-blue-500/20 hover:border-blue-400/40 transition-all duration-300">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-200 text-sm font-medium">Total Pickups</p>
                <p className="text-3xl font-bold text-white mt-1">
                  {monthlyOverview.totalPickups.toLocaleString()}
                </p>
                <p className="text-blue-300 text-xs mt-1">Raw materials collected</p>
              </div>
              <div className="h-12 w-12 bg-blue-500/20 rounded-lg flex items-center justify-center">
                <Package className="h-6 w-6 text-blue-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-900/50 to-purple-800/50 border-purple-500/20 hover:border-purple-400/40 transition-all duration-300">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-200 text-sm font-medium">Active Routes</p>
                <p className="text-3xl font-bold text-white mt-1">
                  {monthlyOverview.activeRoutes}
                </p>
                <p className="text-purple-300 text-xs mt-1">Currently optimized</p>
              </div>
              <div className="h-12 w-12 bg-purple-500/20 rounded-lg flex items-center justify-center">
                <Route className="h-6 w-6 text-purple-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-900/50 to-green-800/50 border-green-500/20 hover:border-green-400/40 transition-all duration-300">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-200 text-sm font-medium">ROI This Month</p>
                <p className="text-3xl font-bold text-white mt-1">
                  ${monthlyOverview.roi.toLocaleString()}
                </p>
                <p className="text-green-300 text-xs mt-1">Quantum optimization savings</p>
              </div>
              <div className="h-12 w-12 bg-green-500/20 rounded-lg flex items-center justify-center">
                <DollarSign className="h-6 w-6 text-green-400" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Fleet View */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Map Placeholder */}
        <Card className="bg-slate-800/50 border-slate-700/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-slate-200">
              <MapPin className="h-5 w-5 text-blue-400" />
              Most Recent Completed Route
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 bg-gradient-to-br from-slate-700/50 to-slate-600/50 rounded-lg flex items-center justify-center border border-slate-600/30">
              <div className="text-center">
                <BarChart3 className="h-12 w-12 text-slate-400 mx-auto mb-3" />
                <p className="text-slate-400 text-sm">Interactive Route Map</p>
                <p className="text-slate-500 text-xs mt-1">FALQ-001: 342km completed</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tables */}
        <div className="space-y-6">
          {/* Last Trip Table */}
          <Card className="bg-slate-800/50 border-slate-700/50">
            <CardHeader>
              <CardTitle className="text-slate-200 text-lg">Last Trip</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow className="border-slate-700">
                    <TableHead className="text-slate-300">Vehicle</TableHead>
                    <TableHead className="text-slate-300">Distance</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {lastTrips.map((trip, index) => (
                    <TableRow key={index} className="border-slate-700/50">
                      <TableCell className="text-slate-200 font-medium">{trip.vehicle}</TableCell>
                      <TableCell className="text-slate-300">{trip.distance}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Vehicle Tracking Table */}
          <Card className="bg-slate-800/50 border-slate-700/50">
            <CardHeader>
              <CardTitle className="text-slate-200 text-lg">Vehicle Tracking</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow className="border-slate-700">
                    <TableHead className="text-slate-300">Vehicle</TableHead>
                    <TableHead className="text-slate-300">Status</TableHead>
                    <TableHead className="text-slate-300">Location</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {activeVehicles.map((vehicle, index) => (
                    <TableRow key={index} className="border-slate-700/50">
                      <TableCell className="text-slate-200 font-medium">{vehicle.vehicle}</TableCell>
                      <TableCell>
                        <Badge 
                          variant="outline" 
                          className={`${
                            vehicle.status === 'In Transit' 
                              ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' 
                              : vehicle.status === 'Loading'
                              ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'
                              : 'bg-green-500/10 text-green-400 border-green-500/20'
                          }`}
                        >
                          {vehicle.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-slate-300">{vehicle.location}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Cost and Efficiency Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-gradient-to-br from-cyan-900/50 to-cyan-800/50 border-cyan-500/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="h-12 w-12 bg-cyan-500/20 rounded-lg flex items-center justify-center">
                <Route className="h-6 w-6 text-cyan-400" />
              </div>
              <div className="text-right">
                <p className="text-cyan-200 text-sm">Distance Optimization</p>
                <p className="text-2xl font-bold text-white">
                  {kpiData.distanceOptimization.improvement}%
                </p>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-cyan-300">Quantum:</span>
                <span className="text-white">{kpiData.distanceOptimization.quantum}km avg</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-cyan-300">Baseline:</span>
                <span className="text-slate-400">{kpiData.distanceOptimization.baseline}km avg</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-900/50 to-orange-800/50 border-orange-500/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="h-12 w-12 bg-orange-500/20 rounded-lg flex items-center justify-center">
                <Fuel className="h-6 w-6 text-orange-400" />
              </div>
              <div className="text-right">
                <p className="text-orange-200 text-sm">Fuel Savings</p>
                <p className="text-2xl font-bold text-white">
                  {kpiData.fuelSavings.improvement}%
                </p>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-orange-300">Quantum:</span>
                <span className="text-white">${kpiData.fuelSavings.quantum}/100km</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-orange-300">Baseline:</span>
                <span className="text-slate-400">${kpiData.fuelSavings.baseline}/100km</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-emerald-900/50 to-emerald-800/50 border-emerald-500/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="h-12 w-12 bg-emerald-500/20 rounded-lg flex items-center justify-center">
                <Target className="h-6 w-6 text-emerald-400" />
              </div>
              <div className="text-right">
                <p className="text-emerald-200 text-sm">Capacity Utilization</p>
                <p className="text-2xl font-bold text-white">
                  {kpiData.capacityUtilization.improvement}%
                </p>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-emerald-300">Quantum:</span>
                <span className="text-white">{kpiData.capacityUtilization.quantum}% avg</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-emerald-300">Baseline:</span>
                <span className="text-slate-400">{kpiData.capacityUtilization.baseline}% avg</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Fleet Route Monitor */}
      <Card className="bg-slate-800/50 border-slate-700/50">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-slate-200">
              <BarChart3 className="h-5 w-5 text-purple-400" />
              Fleet Route Monitor
            </CardTitle>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-slate-400" />
                <Select value={selectedDate} onValueChange={setSelectedDate}>
                  <SelectTrigger className="w-40 bg-slate-700/50 border-slate-600">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="2024-01-15">Jan 15, 2024</SelectItem>
                    <SelectItem value="2024-01-14">Jan 14, 2024</SelectItem>
                    <SelectItem value="2024-01-13">Jan 13, 2024</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant={routeType === "classical" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setRouteType("classical")}
                  className="bg-slate-700 hover:bg-slate-600"
                >
                  Classical
                </Button>
                <Button
                  variant={routeType === "quantum" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setRouteType("quantum")}
                  className="bg-purple-600 hover:bg-purple-700"
                >
                  Quantum
                </Button>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Historical Route Playback */}
          <div>
            <h3 className="text-lg font-semibold text-slate-200 mb-4">Historical Route Playback</h3>
            <div className="h-80 bg-gradient-to-br from-slate-700/50 to-slate-600/50 rounded-lg flex items-center justify-center border border-slate-600/30">
              <div className="text-center">
                <Timer className="h-16 w-16 text-slate-400 mx-auto mb-4" />
                <p className="text-slate-400 text-lg mb-2">Route Visualization</p>
                <p className="text-slate-500 text-sm">
                  Showing {routeType} route for {selectedDate}
                </p>
                <Badge 
                  variant="outline" 
                  className={`mt-3 ${
                    routeType === 'quantum' 
                      ? 'bg-purple-500/10 text-purple-400 border-purple-500/20' 
                      : 'bg-slate-500/10 text-slate-400 border-slate-500/20'
                  }`}
                >
                  {routeType.charAt(0).toUpperCase() + routeType.slice(1)} Mode
                </Badge>
              </div>
            </div>
          </div>

          {/* Optimized Matrices */}
          <div>
            <h3 className="text-lg font-semibold text-slate-200 mb-4">Optimized Matrices Comparison</h3>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-slate-700">
                    <TableHead className="text-slate-300">Metric</TableHead>
                    <TableHead className="text-slate-300">Classical Route</TableHead>
                    <TableHead className="text-slate-300">Quantum Route</TableHead>
                    <TableHead className="text-slate-300">Improvements</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {routeComparison.map((row, index) => (
                    <TableRow key={index} className="border-slate-700/50">
                      <TableCell className="text-slate-200 font-medium">{row.metric}</TableCell>
                      <TableCell className="text-slate-300">{row.classical}</TableCell>
                      <TableCell className="text-slate-300">{row.quantum}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="bg-green-500/10 text-green-400 border-green-500/20">
                          <TrendingUp className="w-3 h-3 mr-1" />
                          {row.improvement}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};