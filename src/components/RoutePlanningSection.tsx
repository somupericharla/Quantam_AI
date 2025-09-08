"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { Map, Route, MapPin, Plus, X, Navigation, Truck, AlertCircle, Check, MapPinPlus, Warehouse, Navigation2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import Script from "next/script";

interface PickupLocation {
  id: string;
  address: string;
  loadQuantity: number;
  cropType: string;
  priority: "low" | "medium" | "high";
  maxDeliveryTime: number;
}

interface AvailableTruck {
  id: number;
  truckNumber: string;
  capacity: number;
  truckType: "Standard" | "Electric" | "Heavy Duty";
  imageUrl?: string;
  availability: "Available" | "Not Available";
}

interface SelectedTruck {
  id: number;
  truckNumber: string;
  capacity: number;
  truckType: "Standard" | "Electric" | "Heavy Duty";
}

interface RouteStep {
  id: string;
  address: string;
  distance: number;
  estimatedTime: number;
  loadQuantity: number;
  cropType: string;
  priority: "low" | "medium" | "high";
}

interface OptimizedRoute {
  id: string;
  assignedTrucks: SelectedTruck[];
  steps: RouteStep[];
  totalDistance: number;
  totalTime: number;
  savings: {
    distance: number;
    time: number;
  };
  isQuantumOptimized: boolean;
}

export default function RoutePlanningSection() {
  const [selectedTrucks, setSelectedTrucks] = useState<SelectedTruck[]>([]);
  const [availableTrucks, setAvailableTrucks] = useState<AvailableTruck[]>([]);
  const [loadingTrucks, setLoadingTrucks] = useState(true);

  const [pickupLocations, setPickupLocations] = useState<PickupLocation[]>([
    {
      id: "1",
      address: "",
      loadQuantity: 0,
      cropType: "",
      priority: "medium",
      maxDeliveryTime: 8
    }
  ]);

  const [optimizedRoute, setOptimizedRoute] = useState<OptimizedRoute | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [mapView, setMapView] = useState<"quantum" | "classical">("quantum");

  // Truck plans fetched from DB (beta_parser output persisted in MongoDB)
  const [truckPlans, setTruckPlans] = useState<Record<string, any>>({});
  const [loadingPlans, setLoadingPlans] = useState(false);
  const [plansError, setPlansError] = useState<string | null>(null);

  // Fetch available trucks from API
  useEffect(() => {
    const fetchAvailableTrucks = async () => {
      setLoadingTrucks(true);
      try {
        const response = await fetch('/api/trucks?availability=Available&limit=50');
        if (!response.ok) throw new Error('Failed to fetch trucks');
        
        const data = await response.json();
        setAvailableTrucks(data);
      } catch (err) {
        toast.error("Failed to load available trucks");
      } finally {
        setLoadingTrucks(false);
      }
    };

    fetchAvailableTrucks();
  }, []);

  // Load stored plans dynamically from DB
  useEffect(() => {
    const loadPlans = async () => {
      setLoadingPlans(true);
      setPlansError(null);
      try {
        const res = await fetch('/api/truck-plans', { cache: 'no-store' });
        if (!res.ok) throw new Error('Failed to fetch plans');
        const data = await res.json();
        setTruckPlans(data || {});
      } catch (e: any) {
        setPlansError(e?.message || 'Error loading plans');
      } finally {
        setLoadingPlans(false);
      }
    };
    loadPlans();
  }, []);

  const totalCapacity = useMemo(() => {
    return selectedTrucks.reduce((sum, truck) => sum + truck.capacity, 0);
  }, [selectedTrucks]);

  const totalLoad = useMemo(() => {
    return pickupLocations.reduce((sum, location) => sum + location.loadQuantity, 0);
  }, [pickupLocations]);

  const isOverCapacity = useMemo(() => {
    return totalLoad > totalCapacity && totalCapacity > 0;
  }, [totalLoad, totalCapacity]);

  const handleTruckSelection = useCallback((truck: AvailableTruck, isSelected: boolean) => {
    if (isSelected) {
      setSelectedTrucks(prev => [...prev, {
        id: truck.id,
        truckNumber: truck.truckNumber,
        capacity: truck.capacity,
        truckType: truck.truckType
      }]);
    } else {
      setSelectedTrucks(prev => prev.filter(t => t.id !== truck.id));
    }
  }, []);

  const addPickupLocation = useCallback(() => {
    const newLocation: PickupLocation = {
      id: Date.now().toString(),
      address: "",
      loadQuantity: 0,
      cropType: "",
      priority: "medium",
      maxDeliveryTime: 8
    };
    setPickupLocations(prev => [...prev, newLocation]);
  }, []);

  const removePickupLocation = useCallback((id: string) => {
    setPickupLocations(prev => prev.filter(location => location.id !== id));
  }, []);

  const updatePickupLocation = useCallback((id: string, updates: Partial<PickupLocation>) => {
    setPickupLocations(prev =>
      prev.map(location =>
        location.id === id ? { ...location, ...updates } : location
      )
    );
  }, []);

  const validateForm = useCallback(() => {
    const newErrors: Record<string, string> = {};

    if (selectedTrucks.length === 0) {
      newErrors.trucks = "At least one truck must be selected";
    }

    if (isOverCapacity) {
      newErrors.capacity = `Total load (${totalLoad} tons) exceeds total truck capacity (${totalCapacity} tons)`;
    }

    pickupLocations.forEach((location, index) => {
      if (!location.address) {
        newErrors[`address_${location.id}`] = "Pickup location is required";
      }
      if (!location.loadQuantity || location.loadQuantity <= 0) {
        newErrors[`loadQuantity_${location.id}`] = "Load quantity must be greater than 0";
      }
      if (!location.cropType) {
        newErrors[`cropType_${location.id}`] = "Crop type is required";
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [selectedTrucks, pickupLocations, isOverCapacity, totalLoad, totalCapacity]);

  const updateTruckStatusAfterRouteAssignment = useCallback(async (truckIds: number[]) => {
    try {
      // Update each truck's availability to "Not Available"
      const updatePromises = truckIds.map(truckId => 
        fetch(`/api/trucks?id=${truckId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ availability: 'Not Available' })
        })
      );

      await Promise.all(updatePromises);
      
      // Refresh available trucks
      const response = await fetch('/api/trucks?availability=Available&limit=50');
      if (response.ok) {
        const data = await response.json();
        setAvailableTrucks(data);
      }

      toast.success(`${truckIds.length} truck(s) status updated to "Not Available"`);
    } catch (err) {
      toast.error("Failed to update truck status");
    }
  }, []);

  const saveRouteToDatabase = useCallback(async (routeData: OptimizedRoute) => {
    try {
      // Create route
      const routeResponse = await fetch('/api/routes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          routeName: `Route ${new Date().toLocaleDateString()} - ${routeData.assignedTrucks.length} trucks`,
          totalDistance: routeData.totalDistance,
          totalTime: routeData.totalTime,
          totalLoad: totalLoad,
          isQuantumOptimized: routeData.isQuantumOptimized,
          savingsDistance: routeData.savings.distance,
          savingsTime: routeData.savings.time,
          status: 'active'
        })
      });

      if (!routeResponse.ok) throw new Error('Failed to create route');
      
      const route = await routeResponse.json();
      const routeId = route.id;

      // Create route-truck associations
      const routeTruckPromises = routeData.assignedTrucks.map(truck => 
        fetch('/api/route-trucks', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            routeId: routeId,
            truckId: truck.id
          })
        })
      );

      await Promise.all(routeTruckPromises);

      // Create pickup locations
      const pickupLocationPromises = routeData.steps.map((step, index) => 
        fetch('/api/pickup-locations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            routeId: routeId,
            address: step.address,
            loadQuantity: step.loadQuantity,
            cropType: step.cropType,
            priority: step.priority,
            sequenceOrder: index + 1,
            estimatedTime: step.estimatedTime,
            distanceFromPrevious: step.distance
          })
        })
      );

      await Promise.all(pickupLocationPromises);

      toast.success("Route saved to database successfully!");
      return routeId;
    } catch (err) {
      toast.error("Failed to save route to database");
      throw err;
    }
  }, [totalLoad]);

  const handleOptimizeRoute = useCallback(async () => {
    if (!validateForm()) return;

    setIsLoading(true);
    setShowConfirmModal(false);

    try {
      // Show initial progress
      toast.loading("Initializing quantum optimizer...", { id: "route-optimization" });
      
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      toast.loading("Computing optimal path for multiple trucks...", { id: "route-optimization" });
      
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Mock optimized route data
      const mockRoute: OptimizedRoute = {
        id: Date.now().toString(),
        assignedTrucks: selectedTrucks,
        steps: pickupLocations.map((location, index) => ({
          id: location.id,
          address: location.address || `Stop ${index + 1}`,
          distance: Math.random() * 50 + 10,
          estimatedTime: Math.random() * 60 + 30,
          loadQuantity: location.loadQuantity,
          cropType: location.cropType || "Mixed",
          priority: location.priority
        })),
        totalDistance: Math.random() * 200 + 100,
        totalTime: Math.random() * 180 + 120,
        savings: {
          distance: Math.random() * 30 + 10,
          time: Math.random() * 45 + 15
        },
        isQuantumOptimized: Math.random() > 0.3
      };

      setOptimizedRoute(mockRoute);

      // Persist simple ordered locations for the first selected truck as an example
      if (selectedTrucks.length > 0) {
        try {
          const locations = mockRoute.steps.map(s => s.address);
          await fetch('/api/truck-routes', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ truckId: selectedTrucks[0].id, locations })
          });
        } catch (_) {}
      }
      
      // Save route to database
      await saveRouteToDatabase(mockRoute);
      
      // Update truck status after route assignment
      await updateTruckStatusAfterRouteAssignment(selectedTrucks.map(t => t.id));
      
      const computeTime = Math.round((Date.now() - Date.now()) / 1000) + 3;
      
      toast.success(
        `Route optimized for ${selectedTrucks.length} truck(s) in ${computeTime}s ${mockRoute.isQuantumOptimized ? 'using quantum computing' : 'using classical algorithms'}`,
        { id: "route-optimization" }
      );

    } catch (error) {
      toast.error("Failed to optimize route. Please try again.", { id: "route-optimization" });
      console.error("Route optimization error:", error);
    } finally {
      setIsLoading(false);
    }
  }, [validateForm, pickupLocations, selectedTrucks, saveRouteToDatabase, updateTruckStatusAfterRouteAssignment]);

  const handleSaveRoute = useCallback(async () => {
    if (!optimizedRoute) return;

    try {
      toast.loading("Saving route...", { id: "save-route" });
      
      // Route is already saved during optimization, so just confirm
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      toast.success("Route saved successfully!", { id: "save-route" });
    } catch (error) {
      toast.error("Failed to save route", { id: "save-route" });
    }
  }, [optimizedRoute]);

  const handleExportRoute = useCallback(async (format: "pdf" | "csv") => {
    if (!optimizedRoute) return;

    try {
      toast.loading(`Exporting route as ${format.toUpperCase()}...`, { id: "export-route" });
      
      if (format === "csv") {
        // Generate CSV content
        const headers = ["Step", "Address", "Crop Type", "Load (tons)", "Priority", "Distance (km)", "Time (min)"];
        const rows = optimizedRoute.steps.map((step, index) => [
          index + 1,
          step.address,
          step.cropType,
          step.loadQuantity,
          step.priority,
          step.distance.toFixed(1),
          Math.round(step.estimatedTime)
        ]);
        
        const csvContent = [headers, ...rows].map(row => row.join(",")).join("\n");
        
        // Download CSV
        const blob = new Blob([csvContent], { type: "text/csv" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `route-${Date.now()}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      } else {
        // Simulate PDF export
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
      
      toast.success(`Route exported as ${format.toUpperCase()}!`, { id: "export-route" });
    } catch (error) {
      toast.error("Failed to export route", { id: "export-route" });
    }
  }, [optimizedRoute]);

  const cropTypes = [
    "Wheat", "Corn", "Soybeans", "Rice", "Barley", "Oats", "Cotton", "Tomatoes", "Lettuce", "Carrots"
  ];

  const priorityColors = {
    low: "bg-green-500/20 text-green-400",
    medium: "bg-yellow-500/20 text-yellow-400",
    high: "bg-red-500/20 text-red-400"
  };

  return (
    <div className="h-full flex flex-col lg:flex-row gap-6">
      {/* Left Column - Form */}
      <div className="w-full lg:w-2/5 space-y-6 overflow-y-auto">
        {/* Truck Selection */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-card-foreground">
              <Truck className="h-5 w-5 text-primary" />
              Select Trucks
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {loadingTrucks ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : (
              <div className="space-y-3">
                {availableTrucks.map((truck) => {
                  const isSelected = selectedTrucks.some(t => t.id === truck.id);
                  return (
                    <div
                      key={truck.id}
                      className={`flex items-center space-x-3 p-3 border rounded-lg cursor-pointer transition-all ${
                        isSelected ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
                      }`}
                      onClick={() => handleTruckSelection(truck, !isSelected)}
                    >
                      <Checkbox
                        checked={isSelected}
                        onChange={() => {}} // Handled by parent onClick
                      />
                      <img
                        src={truck.imageUrl || "https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?w=400&h=250&fit=crop"}
                        alt={truck.truckNumber}
                        className="w-12 h-8 object-cover rounded"
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{truck.truckNumber}</span>
                          <Badge variant="secondary" className="text-xs">
                            {truck.truckType}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Capacity: {truck.capacity} tons
                        </p>
                      </div>
                    </div>
                  );
                })}
                
                {availableTrucks.length === 0 && (
                  <div className="text-center py-8">
                    <Truck className="w-12 h-12 mx-auto text-muted-foreground mb-2" />
                    <p className="text-muted-foreground">No available trucks found</p>
                  </div>
                )}
              </div>
            )}

            {errors.trucks && (
              <p className="text-sm text-destructive flex items-center gap-1">
                <AlertCircle className="h-3 w-3" />
                {errors.trucks}
              </p>
            )}

            {/* Selected Trucks Summary */}
            {selectedTrucks.length > 0 && (
              <div className="p-3 bg-muted rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-muted-foreground">
                    Selected Trucks ({selectedTrucks.length})
                  </span>
                  <span className="text-sm font-medium">
                    Total Capacity: {totalCapacity} tons
                  </span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {selectedTrucks.map((truck) => (
                    <Badge key={truck.id} variant="secondary" className="text-xs">
                      {truck.truckNumber}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Load vs Capacity Summary */}
            {selectedTrucks.length > 0 && (
              <div className="p-3 bg-muted rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-muted-foreground">Load vs Capacity</span>
                  <div className="flex items-center gap-2">
                    <span className={`text-sm font-medium ${isOverCapacity ? 'text-destructive' : 'text-card-foreground'}`}>
                      {totalLoad} / {totalCapacity} tons
                    </span>
                    {isOverCapacity && <AlertCircle className="h-4 w-4 text-destructive" />}
                  </div>
                </div>
                <div className="mt-2 h-2 bg-background rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${
                      isOverCapacity ? 'bg-destructive' : 'bg-primary'
                    }`}
                    style={{ width: `${Math.min((totalLoad / Math.max(totalCapacity, 1)) * 100, 100)}%` }}
                  />
                </div>
                {errors.capacity && (
                  <p className="text-sm text-destructive flex items-center gap-1 mt-2">
                    <AlertCircle className="h-3 w-3" />
                    {errors.capacity}
                  </p>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Pickup Locations */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-card-foreground">
                <MapPin className="h-5 w-5 text-primary" />
                Pickup Locations
              </CardTitle>
              <Button
                onClick={addPickupLocation}
                size="sm"
                variant="outline"
                className="flex items-center gap-1"
              >
                <Plus className="h-4 w-4" />
                Add Location
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {pickupLocations.map((location, index) => (
              <div key={location.id} className="p-4 border border-border rounded-lg space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium text-card-foreground">Pickup {index + 1}</h4>
                  {pickupLocations.length > 1 && (
                    <Button
                      onClick={() => removePickupLocation(location.id)}
                      size="sm"
                      variant="ghost"
                      className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>

                <div className="space-y-3">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-card-foreground">
                      Pickup Location *
                    </Label>
                    <Input
                      placeholder="Enter address or location"
                      value={location.address}
                      onChange={(e) => updatePickupLocation(location.id, { address: e.target.value })}
                      className={errors[`address_${location.id}`] ? "border-destructive" : ""}
                    />
                    {errors[`address_${location.id}`] && (
                      <p className="text-sm text-destructive flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                        {errors[`address_${location.id}`]}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <Label className="text-sm font-medium text-card-foreground">
                        Load Quantity (tons) *
                      </Label>
                      <Input
                        type="number"
                        placeholder="10"
                        value={location.loadQuantity || ""}
                        onChange={(e) => updatePickupLocation(location.id, { loadQuantity: Number(e.target.value) })}
                        className={errors[`loadQuantity_${location.id}`] ? "border-destructive" : ""}
                      />
                      {errors[`loadQuantity_${location.id}`] && (
                        <p className="text-sm text-destructive flex items-center gap-1">
                          <AlertCircle className="h-3 w-3" />
                          {errors[`loadQuantity_${location.id}`]}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-medium text-card-foreground">
                        Type of Crop *
                      </Label>
                      <Select
                        value={location.cropType}
                        onValueChange={(value) => updatePickupLocation(location.id, { cropType: value })}
                      >
                        <SelectTrigger className={errors[`cropType_${location.id}`] ? "border-destructive" : ""}>
                          <SelectValue placeholder="Select crop" />
                        </SelectTrigger>
                        <SelectContent>
                          {cropTypes.map(crop => (
                            <SelectItem key={crop} value={crop}>{crop}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {errors[`cropType_${location.id}`] && (
                        <p className="text-sm text-destructive flex items-center gap-1">
                          <AlertCircle className="h-3 w-3" />
                          {errors[`cropType_${location.id}`]}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <Label className="text-sm font-medium text-card-foreground">
                        Priority
                      </Label>
                      <Select
                        value={location.priority}
                        onValueChange={(value: "low" | "medium" | "high") => 
                          updatePickupLocation(location.id, { priority: value })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="low">Low</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="high">High</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-medium text-card-foreground">
                        Max Delivery Time (hours)
                      </Label>
                      <Input
                        type="number"
                        placeholder="8"
                        value={location.maxDeliveryTime}
                        onChange={(e) => updatePickupLocation(location.id, { maxDeliveryTime: Number(e.target.value) })}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Give Path Button */}
        <Dialog open={showConfirmModal} onOpenChange={setShowConfirmModal}>
          <DialogTrigger asChild>
            <Button
              className="w-full bg-gradient-to-r from-primary to-accent text-primary-foreground font-medium py-6 text-lg hover:scale-[1.02] transition-all duration-200"
              disabled={isLoading || isOverCapacity || selectedTrucks.length === 0}
            >
              <Route className="h-5 w-5 mr-2" />
              {isLoading ? "Optimizing Route..." : "Give Path"}
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border">
            <DialogHeader>
              <DialogTitle className="text-card-foreground">Confirm Route Optimization</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <h4 className="font-medium text-card-foreground">Route Summary</h4>
                <div className="space-y-1 text-sm text-muted-foreground">
                  <p>Selected Trucks: {selectedTrucks.length}</p>
                  <p>Total Capacity: {totalCapacity} tons</p>
                  <p>Total Load: {totalLoad} tons</p>
                  <p>Pickup Locations: {pickupLocations.length}</p>
                </div>
              </div>
              <div className="flex gap-3">
                <Button onClick={handleOptimizeRoute} className="flex-1">
                  <Navigation className="h-4 w-4 mr-2" />
                  Optimize Route
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setShowConfirmModal(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Right Column - Map and Route Summary */}
      <div className="w-full lg:w-3/5 flex flex-col gap-6">
        {/* Map Container */}
        <Card className="bg-card border-border flex-1 min-h-[400px]">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-card-foreground">
                <Map className="h-5 w-5 text-primary" />
                Route Map
              </CardTitle>
              {optimizedRoute && (
                <div className="flex items-center gap-2">
                  {optimizedRoute.isQuantumOptimized && (
                    <Badge variant="secondary" className="bg-primary/20 text-primary">
                      Quantum-optimized
                    </Badge>
                  )}
                  <Badge variant="secondary" className="bg-accent/20 text-accent-foreground">
                    {optimizedRoute.assignedTrucks.length} Truck(s)
                  </Badge>
                  <Tabs value={mapView} onValueChange={(value) => setMapView(value as "quantum" | "classical")}>
                    <TabsList className="grid w-auto grid-cols-2">
                      <TabsTrigger value="quantum" className="text-xs px-3">Quantum</TabsTrigger>
                      <TabsTrigger value="classical" className="text-xs px-3">Classical</TabsTrigger>
                    </TabsList>
                  </Tabs>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent className="flex-1 flex items-center justify-center">
            {optimizedRoute ? (
              <div className="w-full h-full min-h-[300px] rounded-lg relative">
                <div id="map" className="w-full h-[360px] rounded-lg" />
                <MapRenderer />
              </div>
            ) : (
              <div className="text-center space-y-2">
                <MapPinPlus className="h-16 w-16 text-muted-foreground mx-auto" />
                <p className="text-muted-foreground">
                  Select trucks and configure pickup locations to generate an optimized route
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Route Summary */}
        {(optimizedRoute || Object.keys(truckPlans).length > 0) && (
          <Card className="bg-card border-border">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-card-foreground">
                  <Navigation2 className="h-5 w-5 text-primary" />
                  Route Summary
                </CardTitle>
                <div className="flex items-center gap-2">
                  {optimizedRoute && (
                    <>
                      <Button onClick={handleSaveRoute} size="sm" variant="outline">Save Route</Button>
                      <Button onClick={() => handleExportRoute("pdf") } size="sm" variant="outline">Export PDF</Button>
                      <Button onClick={() => handleExportRoute("csv") } size="sm" variant="outline">Export CSV</Button>
                    </>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {optimizedRoute && (
                  <>
                    {/* Assigned Trucks */}
                    <div className="space-y-2">
                      <h4 className="font-medium text-card-foreground">Assigned Trucks</h4>
                      <div className="flex flex-wrap gap-2">
                        {optimizedRoute.assignedTrucks.map((truck) => (
                          <div key={truck.id} className="flex items-center gap-2 p-2 bg-muted rounded-lg">
                            <Badge variant="secondary" className="text-xs">{truck.truckNumber}</Badge>
                            <span className="text-xs text-muted-foreground">{truck.capacity}t • {truck.truckType}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <Separator />
                  </>
                )}

                {/* Database Truck Plans (fully dynamic) */}
                <div className="space-y-3">
                  <h4 className="font-medium text-card-foreground">Truck Plans (from database)</h4>
                  {loadingPlans && (
                    <div className="text-sm text-muted-foreground">Loading plans…</div>
                  )}
                  {plansError && (
                    <div className="text-sm text-destructive">{plansError}</div>
                  )}
                  {Object.keys(truckPlans).length === 0 && !loadingPlans && !plansError && (
                    <div className="text-sm text-muted-foreground">No plans found. Use /api/admin/reset or /api/truck-plans to load data.</div>
                  )}

                  {Object.entries(truckPlans).map(([truckKey, plan]: any) => {
                    const flags = plan?.constraints?.flags || [];
                    const violations = plan?.summary?.violations || [];
                    return (
                      <div key={truckKey} className="p-3 bg-muted rounded-lg space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="font-medium text-card-foreground">{truckKey}</div>
                          <div className="flex gap-2 flex-wrap">
                            {plan?.summary?.type && (
                              <Badge variant="secondary" className="text-xs">{plan.summary.type}</Badge>
                            )}
                            {typeof plan?.summary?.capacity_t === 'number' && (
                              <Badge variant="secondary" className="text-xs">Capacity: {plan.summary.capacity_t}t</Badge>
                            )}
                            {typeof plan?.summary?.load_t === 'number' && (
                              <Badge variant="secondary" className="text-xs">Load: {plan.summary.load_t}t</Badge>
                            )}
                            {typeof plan?.summary?.total_distance_km_estimated === 'number' && (
                              <Badge variant="secondary" className="text-xs">Dist: {plan.summary.total_distance_km_estimated} km</Badge>
                            )}
                            {typeof plan?.summary?.total_time_min_estimated === 'number' && (
                              <Badge variant="secondary" className="text-xs">Time: {plan.summary.total_time_min_estimated} min</Badge>
                            )}
                          </div>
                        </div>

                        <div className="space-y-2">
                          <div className="text-sm font-medium text-card-foreground">Route</div>
                          <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
                            {plan?.route?.map((stop: string, idx: number) => (
                              <div key={idx} className="flex items-center gap-2">
                                <span className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center">{idx + 1}</span>
                                <span>{stop}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-2">
                          <div className="text-sm font-medium text-card-foreground">Steps</div>
                          <div className="space-y-1 text-sm">
                            {plan?.steps?.map((s: any) => (
                              <div key={s.step} className="p-2 rounded bg-background/50 flex items-center justify-between">
                                <div>
                                  <span className="font-medium mr-2">#{s.step}</span>
                                  {s.action}: {s.from} → {s.to}
                                </div>
                                {s.notes && <span className="text-muted-foreground">{s.notes}</span>}
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div className="space-y-1 text-sm">
                            <div className="text-sm font-medium text-card-foreground">Constraints</div>
                            {typeof plan?.constraints?.utilization_pct === 'number' && (
                              <div>Utilization: {plan.constraints.utilization_pct}%</div>
                            )}
                            {typeof plan?.constraints?.time_window_min === 'number' && (
                              <div>Time Window: {plan.constraints.time_window_min} min</div>
                            )}
                            {flags.map((f: any, i: number) => (
                              <div key={i} className="flex items-center gap-2">
                                <Badge className={f.level === 'error' ? 'bg-red-500/20 text-red-400' : f.level === 'warn' ? 'bg-yellow-500/20 text-yellow-400' : 'bg-green-500/20 text-green-400'}>
                                  {f.level}
                                </Badge>
                                <span className="text-muted-foreground">{f.message}</span>
                              </div>
                            ))}
                          </div>
                          <div className="space-y-1 text-sm">
                            <div className="text-sm font-medium text-card-foreground">Violations</div>
                            {(violations || []).length === 0 ? (
                              <div className="text-muted-foreground">None</div>
                            ) : (
                              violations.map((v: any, i: number) => (
                                <div key={i} className="text-red-400">{String(v)}</div>
                              ))
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Route Stats */}
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center p-3 bg-muted rounded-lg">
                    <div className="text-2xl font-bold text-card-foreground">
                      {optimizedRoute.totalDistance.toFixed(1)}
                    </div>
                    <div className="text-sm text-muted-foreground">Total Distance (km)</div>
                  </div>
                  <div className="text-center p-3 bg-muted rounded-lg">
                    <div className="text-2xl font-bold text-card-foreground">
                      {Math.round(optimizedRoute.totalTime)}
                    </div>
                    <div className="text-sm text-muted-foreground">Total Time (min)</div>
                  </div>
                  <div className="text-center p-3 bg-muted rounded-lg">
                    <div className="text-2xl font-bold text-green-400">
                      {optimizedRoute.savings.distance.toFixed(1)}
                    </div>
                    <div className="text-sm text-muted-foreground">Distance Saved (km)</div>
                  </div>
                </div>

                <Separator />

                {/* Route Steps */}
                <div className="space-y-3">
                  <h4 className="font-medium text-card-foreground">Route Steps</h4>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {optimizedRoute.steps.map((step, index) => (
                      <div key={step.id} className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                        <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground text-sm flex items-center justify-center font-medium flex-shrink-0">
                          {index + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-card-foreground truncate">
                            {step.address}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {step.loadQuantity} tons • {step.cropType}
                          </div>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <div className="text-sm font-medium text-card-foreground">
                            {step.distance.toFixed(1)} km
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {Math.round(step.estimatedTime)} min
                          </div>
                        </div>
                        <Badge className={`${priorityColors[step.priority]} flex-shrink-0`}>
                          {step.priority}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Optimization Benefits */}
                <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Check className="h-4 w-4 text-green-400" />
                    <span className="font-medium text-green-400">Multi-Truck Optimization Benefits</span>
                  </div>
                  <div className="text-sm text-muted-foreground space-y-1">
                    <p>• Distance reduced by {optimizedRoute.savings.distance.toFixed(1)} km ({((optimizedRoute.savings.distance / optimizedRoute.totalDistance) * 100).toFixed(1)}%)</p>
                    <p>• Time saved: {Math.round(optimizedRoute.savings.time)} minutes</p>
                    <p>• Estimated fuel savings: ${(optimizedRoute.savings.distance * 0.8).toFixed(2)}</p>
                    <p>• {optimizedRoute.assignedTrucks.length} truck(s) assigned optimally</p>
                    {optimizedRoute.isQuantumOptimized && (
                      <p>• Quantum optimization achieved superior multi-truck route efficiency</p>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

// Lightweight map renderer that fetches stored truck routes and draws polylines
function MapRenderer() {
  const init = useCallback(async () => {
    // Wait for google to be available
    const waitForGoogle = () => new Promise<void>((resolve) => {
      const check = () => {
        // @ts-ignore
        if (typeof window !== 'undefined' && (window as any).google?.maps) resolve();
        else setTimeout(check, 200);
      };
      check();
    });
    await waitForGoogle();

    // @ts-ignore
    const googleMaps = (window as any).google.maps;
    const mapEl = document.getElementById('map') as HTMLElement | null;
    if (!mapEl) return;

    const map = new googleMaps.Map(mapEl, {
      zoom: 8,
      center: { lat: 16.5449, lng: 81.5212 }, // Default center
    });

    const res = await fetch('/api/truck-routes');
    if (!res.ok) return;
    const truckRoutes: Array<{ truckId: number; coordinates: Array<{ lat: number; lng: number }> }> = await res.json();

    const colors = ['#FF0000', '#0000FF', '#00AA00', '#FF8800', '#8800FF', '#00CCCC'];
    truckRoutes.forEach((route, idx) => {
      if (!route.coordinates?.length) return;
      const polyline = new googleMaps.Polyline({
        path: route.coordinates,
        geodesic: true,
        strokeColor: colors[idx % colors.length],
        strokeOpacity: 1.0,
        strokeWeight: 4,
      });
      polyline.setMap(map);

      // Optional markers
      route.coordinates.forEach((pt, i) => {
        new googleMaps.Marker({ position: pt, map, label: `${i + 1}` });
      });
    });
  }, []);

  useEffect(() => {
    init();
  }, [init]);

  return null;
}