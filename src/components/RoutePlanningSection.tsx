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
import { toast } from "sonner";

interface PickupLocation {
  id: string;
  address: string;
  loadQuantity: number;
  cropType: string;
  priority: "low" | "medium" | "high";
  maxDeliveryTime: number;
}

interface TruckDetails {
  truckNumber: string;
  capacity: number;
  type: "refrigerated" | "non-refrigerated";
  additionalInfo: string;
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
  const [truckDetails, setTruckDetails] = useState<TruckDetails>({
    truckNumber: "",
    capacity: 0,
    type: "non-refrigerated",
    additionalInfo: ""
  });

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

  const totalLoad = useMemo(() => {
    return pickupLocations.reduce((sum, location) => sum + location.loadQuantity, 0);
  }, [pickupLocations]);

  const isOverCapacity = useMemo(() => {
    return totalLoad > truckDetails.capacity && truckDetails.capacity > 0;
  }, [totalLoad, truckDetails.capacity]);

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

  const updateTruckDetails = useCallback((updates: Partial<TruckDetails>) => {
    setTruckDetails(prev => ({ ...prev, ...updates }));
  }, []);

  const validateForm = useCallback(() => {
    const newErrors: Record<string, string> = {};

    if (!truckDetails.truckNumber) {
      newErrors.truckNumber = "Truck number is required";
    }

    if (!truckDetails.capacity || truckDetails.capacity <= 0) {
      newErrors.capacity = "Capacity must be greater than 0";
    }

    if (isOverCapacity) {
      newErrors.capacity = `Total load (${totalLoad}) exceeds truck capacity (${truckDetails.capacity})`;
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
  }, [truckDetails, pickupLocations, isOverCapacity, totalLoad]);

  const handleOptimizeRoute = useCallback(async () => {
    if (!validateForm()) return;

    setIsLoading(true);
    setShowConfirmModal(false);

    try {
      // Simulate API call with progress
      const startTime = Date.now();
      
      // Show initial progress
      toast.loading("Initializing quantum optimizer...", { id: "route-optimization" });
      
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      toast.loading("Computing optimal path...", { id: "route-optimization" });
      
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Mock optimized route data
      const mockRoute: OptimizedRoute = {
        id: Date.now().toString(),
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
      
      const computeTime = Math.round((Date.now() - startTime) / 1000);
      
      toast.success(
        `Route optimized in ${computeTime}s ${mockRoute.isQuantumOptimized ? 'using quantum computing' : 'using classical algorithms'}`,
        { id: "route-optimization" }
      );

    } catch (error) {
      toast.error("Failed to optimize route. Please try again.", { id: "route-optimization" });
      console.error("Route optimization error:", error);
    } finally {
      setIsLoading(false);
    }
  }, [validateForm, pickupLocations]);

  const handleSaveRoute = useCallback(async () => {
    if (!optimizedRoute) return;

    try {
      toast.loading("Saving route...", { id: "save-route" });
      
      // Simulate API call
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
      
      // Simulate export
      await new Promise(resolve => setTimeout(resolve, 1000));
      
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
        {/* Truck Details */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-card-foreground">
              <Truck className="h-5 w-5 text-primary" />
              Truck Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="truckNumber" className="text-sm font-medium text-card-foreground">
                  Truck Number *
                </Label>
                <Input
                  id="truckNumber"
                  placeholder="TRK-001"
                  value={truckDetails.truckNumber}
                  onChange={(e) => updateTruckDetails({ truckNumber: e.target.value })}
                  className={errors.truckNumber ? "border-destructive" : ""}
                />
                {errors.truckNumber && (
                  <p className="text-sm text-destructive flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" />
                    {errors.truckNumber}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="capacity" className="text-sm font-medium text-card-foreground">
                  Capacity (tons) *
                </Label>
                <Input
                  id="capacity"
                  type="number"
                  placeholder="25"
                  value={truckDetails.capacity || ""}
                  onChange={(e) => updateTruckDetails({ capacity: Number(e.target.value) })}
                  className={errors.capacity ? "border-destructive" : ""}
                />
                {errors.capacity && (
                  <p className="text-sm text-destructive flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" />
                    {errors.capacity}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium text-card-foreground">Type *</Label>
              <Select
                value={truckDetails.type}
                onValueChange={(value: "refrigerated" | "non-refrigerated") => 
                  updateTruckDetails({ type: value })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="non-refrigerated">Non-Refrigerated</SelectItem>
                  <SelectItem value="refrigerated">Refrigerated</SelectItem>
                </SelectContent>
              </Select>
              {truckDetails.type === "refrigerated" && (
                <p className="text-xs text-muted-foreground">
                  Temperature-controlled transport for perishable goods
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="additionalInfo" className="text-sm font-medium text-card-foreground">
                Additional Information
              </Label>
              <Textarea
                id="additionalInfo"
                placeholder="Special requirements, restrictions, etc."
                value={truckDetails.additionalInfo}
                onChange={(e) => updateTruckDetails({ additionalInfo: e.target.value })}
                rows={3}
              />
            </div>

            {/* Load Summary */}
            <div className="p-3 bg-muted rounded-lg">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-muted-foreground">Total Load</span>
                <div className="flex items-center gap-2">
                  <span className={`text-sm font-medium ${isOverCapacity ? 'text-destructive' : 'text-card-foreground'}`}>
                    {totalLoad} / {truckDetails.capacity} tons
                  </span>
                  {isOverCapacity && <AlertCircle className="h-4 w-4 text-destructive" />}
                </div>
              </div>
              <div className="mt-2 h-2 bg-background rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${
                    isOverCapacity ? 'bg-destructive' : 'bg-primary'
                  }`}
                  style={{ width: `${Math.min((totalLoad / Math.max(truckDetails.capacity, 1)) * 100, 100)}%` }}
                />
              </div>
            </div>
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
              disabled={isLoading || isOverCapacity}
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
                  <p>Truck: {truckDetails.truckNumber} ({truckDetails.type})</p>
                  <p>Capacity: {truckDetails.capacity} tons</p>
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
              <div className="w-full h-full min-h-[300px] bg-muted rounded-lg flex items-center justify-center relative">
                <div className="text-center space-y-2">
                  <Map className="h-16 w-16 text-primary mx-auto" />
                  <p className="text-sm text-muted-foreground">
                    Interactive map showing {mapView} optimized route
                  </p>
                  <div className="flex items-center justify-center gap-4 mt-4">
                    {optimizedRoute.steps.map((step, index) => (
                      <div key={step.id} className="flex items-center gap-1">
                        <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center font-medium">
                          {index + 1}
                        </div>
                        <span className="text-xs text-muted-foreground max-w-20 truncate">
                          {step.address}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center space-y-2">
                <MapPinPlus className="h-16 w-16 text-muted-foreground mx-auto" />
                <p className="text-muted-foreground">
                  Configure your truck and pickup locations to generate an optimized route
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Route Summary */}
        {optimizedRoute && (
          <Card className="bg-card border-border">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-card-foreground">
                  <Navigation2 className="h-5 w-5 text-primary" />
                  Route Summary
                </CardTitle>
                <div className="flex items-center gap-2">
                  <Button
                    onClick={handleSaveRoute}
                    size="sm"
                    variant="outline"
                  >
                    Save Route
                  </Button>
                  <Button
                    onClick={() => handleExportRoute("pdf")}
                    size="sm"
                    variant="outline"
                  >
                    Export PDF
                  </Button>
                  <Button
                    onClick={() => handleExportRoute("csv")}
                    size="sm"
                    variant="outline"
                  >
                    Export CSV
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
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
                  <div className="space-y-2">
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
                    <span className="font-medium text-green-400">Optimization Benefits</span>
                  </div>
                  <div className="text-sm text-muted-foreground space-y-1">
                    <p>• Distance reduced by {optimizedRoute.savings.distance.toFixed(1)} km ({((optimizedRoute.savings.distance / optimizedRoute.totalDistance) * 100).toFixed(1)}%)</p>
                    <p>• Time saved: {Math.round(optimizedRoute.savings.time)} minutes</p>
                    <p>• Estimated fuel savings: ${(optimizedRoute.savings.distance * 0.8).toFixed(2)}</p>
                    {optimizedRoute.isQuantumOptimized && (
                      <p>• Quantum optimization achieved superior route efficiency</p>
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