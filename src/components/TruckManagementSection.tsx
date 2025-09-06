"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { 
  Truck, 
  Grid3x2, 
  Table2, 
  LayoutGrid, 
  TruckElectric
} from "lucide-react";
import { toast } from "sonner";

interface Truck {
  id: string;
  truck_number: string;
  image_url?: string;
  capacity: number;
  load_efficiency: number;
  fuel_efficiency: number;
  truck_type: "Standard" | "Electric" | "Heavy Duty";
  availability: "Available" | "Not Available";
}

interface ShipmentOrder {
  id: string;
  order_id: string;
  pickup_point: string;
  date: string;
  status: "reached" | "not_reached";
}

interface AddTruckFormData {
  truck_number: string;
  capacity: number;
  load_efficiency: number;
  fuel_efficiency: number;
  truck_type: "Standard" | "Electric" | "Heavy Duty";
  image_url?: string;
}

export default function TruckManagementSection() {
  const [view, setView] = useState<"grid" | "detail">("grid");
  const [selectedTruck, setSelectedTruck] = useState<Truck | null>(null);
  const [trucks, setTrucks] = useState<Truck[]>([]);
  const [shipmentOrders, setShipmentOrders] = useState<ShipmentOrder[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"truck_number" | "availability">("truck_number");
  const [filterBy, setFilterBy] = useState<"all" | "Available" | "Not Available">("all");
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isAddTruckOpen, setIsAddTruckOpen] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [editingField, setEditingField] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<Partial<Truck>>({});
  const [currentPage, setCurrentPage] = useState(1);
  const ordersPerPage = 10;

  const [addTruckForm, setAddTruckForm] = useState<AddTruckFormData>({
    truck_number: "",
    capacity: 0,
    load_efficiency: 0,
    fuel_efficiency: 0,
    truck_type: "Standard",
    image_url: ""
  });

  // Mock data for demonstration
  const mockTrucks: Truck[] = [
    {
      id: "1",
      truck_number: "TR001",
      image_url: "https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?w=400&h=250&fit=crop",
      capacity: 25000,
      load_efficiency: 85,
      fuel_efficiency: 12.5,
      truck_type: "Standard",
      availability: "Available"
    },
    {
      id: "2",
      truck_number: "TR002",
      image_url: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=250&fit=crop",
      capacity: 30000,
      load_efficiency: 92,
      fuel_efficiency: 8.2,
      truck_type: "Electric",
      availability: "Not Available"
    },
    {
      id: "3",
      truck_number: "TR003",
      image_url: "https://images.unsplash.com/photo-1593642532973-d31b6557fa68?w=400&h=250&fit=crop",
      capacity: 40000,
      load_efficiency: 78,
      fuel_efficiency: 15.8,
      truck_type: "Heavy Duty",
      availability: "Available"
    }
  ];

  const mockOrders: ShipmentOrder[] = [
    {
      id: "1",
      order_id: "ORD001",
      pickup_point: "Warehouse A",
      date: "2024-01-15",
      status: "reached"
    },
    {
      id: "2",
      order_id: "ORD002",
      pickup_point: "Distribution Center B",
      date: "2024-01-16",
      status: "not_reached"
    },
    {
      id: "3",
      order_id: "ORD003",
      pickup_point: "Factory C",
      date: "2024-01-17",
      status: "reached"
    }
  ];

  useEffect(() => {
    // Simulate API call
    const fetchTrucks = async () => {
      setIsLoading(true);
      try {
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        setTrucks(mockTrucks);
        setError(null);
      } catch (err) {
        setError("Failed to load trucks");
        toast.error("Failed to load trucks");
      } finally {
        setIsLoading(false);
      }
    };

    fetchTrucks();
  }, []);

  const fetchShipmentOrders = useCallback(async (truckId: string) => {
    setIsLoadingOrders(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      setShipmentOrders(mockOrders);
    } catch (err) {
      toast.error("Failed to load shipment orders");
    } finally {
      setIsLoadingOrders(false);
    }
  }, []);

  const handleTruckClick = useCallback((truck: Truck) => {
    setSelectedTruck(truck);
    setView("detail");
    fetchShipmentOrders(truck.id);
  }, [fetchShipmentOrders]);

  const handleBackToGrid = useCallback(() => {
    setView("grid");
    setSelectedTruck(null);
    setEditingField(null);
    setEditValues({});
  }, []);

  const filteredAndSortedTrucks = trucks
    .filter(truck => {
      const matchesSearch = truck.truck_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          truck.truck_type.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesFilter = filterBy === "all" || truck.availability === filterBy;
      return matchesSearch && matchesFilter;
    })
    .sort((a, b) => {
      if (sortBy === "truck_number") {
        return a.truck_number.localeCompare(b.truck_number);
      }
      return a.availability.localeCompare(b.availability);
    });

  const handleAddTruck = async () => {
    if (!addTruckForm.truck_number.trim()) {
      toast.error("Truck number is required");
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);

    try {
      // Simulate upload progress
      for (let i = 0; i <= 100; i += 10) {
        setUploadProgress(i);
        await new Promise(resolve => setTimeout(resolve, 100));
      }

      const newTruck: Truck = {
        id: Date.now().toString(),
        truck_number: addTruckForm.truck_number,
        image_url: addTruckForm.image_url || "https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?w=400&h=250&fit=crop",
        capacity: addTruckForm.capacity,
        load_efficiency: addTruckForm.load_efficiency,
        fuel_efficiency: addTruckForm.fuel_efficiency,
        truck_type: addTruckForm.truck_type,
        availability: "Available"
      };

      setTrucks(prev => [...prev, newTruck]);
      setIsAddTruckOpen(false);
      setAddTruckForm({
        truck_number: "",
        capacity: 0,
        load_efficiency: 0,
        fuel_efficiency: 0,
        truck_type: "Standard",
        image_url: ""
      });
      toast.success("Truck added successfully");
    } catch (err) {
      toast.error("Failed to add truck");
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const handleEditField = useCallback((field: string) => {
    if (!selectedTruck) return;
    setEditingField(field);
    setEditValues({ [field]: selectedTruck[field as keyof Truck] });
  }, [selectedTruck]);

  const handleSaveEdit = useCallback(async () => {
    if (!selectedTruck || !editingField) return;

    try {
      const updatedTruck = { ...selectedTruck, ...editValues };
      setTrucks(prev => prev.map(truck => 
        truck.id === selectedTruck.id ? updatedTruck : truck
      ));
      setSelectedTruck(updatedTruck);
      setEditingField(null);
      setEditValues({});
      toast.success("Truck updated successfully");
    } catch (err) {
      toast.error("Failed to update truck");
    }
  }, [selectedTruck, editingField, editValues]);

  const handleCancelEdit = useCallback(() => {
    setEditingField(null);
    setEditValues({});
  }, []);

  const handleOrderStatusToggle = useCallback(async (orderId: string, currentStatus: string) => {
    const newStatus = currentStatus === "reached" ? "not_reached" : "reached";
    
    // Optimistic update
    setShipmentOrders(prev => prev.map(order => 
      order.id === orderId ? { ...order, status: newStatus as "reached" | "not_reached" } : order
    ));

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      toast.success(`Order status updated to ${newStatus.replace("_", " ")}`);
    } catch (err) {
      // Rollback on error
      setShipmentOrders(prev => prev.map(order => 
        order.id === orderId ? { ...order, status: currentStatus as "reached" | "not_reached" } : order
      ));
      toast.error("Failed to update order status");
    }
  }, []);

  const paginatedOrders = shipmentOrders.slice(
    (currentPage - 1) * ordersPerPage,
    currentPage * ordersPerPage
  );

  const totalPages = Math.ceil(shipmentOrders.length / ordersPerPage);

  const exportToCSV = useCallback(() => {
    const headers = ["S.No", "Order ID", "Pickup Point", "Date", "Status"];
    const csvContent = [
      headers.join(","),
      ...shipmentOrders.map((order, index) => [
        index + 1,
        order.order_id,
        order.pickup_point,
        order.date,
        order.status.replace("_", " ")
      ].join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `truck-${selectedTruck?.truck_number}-orders.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success("Orders exported to CSV");
  }, [shipmentOrders, selectedTruck]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          <p className="text-muted-foreground">Loading trucks...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center space-y-4">
          <p className="text-destructive">{error}</p>
          <Button onClick={() => window.location.reload()}>Retry</Button>
        </div>
      </div>
    );
  }

  if (view === "detail" && selectedTruck) {
    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button variant="outline" onClick={handleBackToGrid}>
              ← Back to Grid
            </Button>
            <h2 className="text-2xl font-heading font-bold">Fleet Management - {selectedTruck.truck_number}</h2>
          </div>
          <Button onClick={exportToCSV} variant="outline">
            Export CSV
          </Button>
        </div>

        {/* Truck Detail Card */}
        <Card className="bg-card">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Left: Truck Image */}
              <div className="space-y-4">
                <img
                  src={selectedTruck.image_url || "https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?w=400&h=250&fit=crop"}
                  alt={selectedTruck.truck_number}
                  className="w-full aspect-video object-cover rounded-lg"
                />
              </div>

              {/* Right: Truck Details */}
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-heading font-semibold mb-4">Truck Details</h3>
                  <div className="space-y-4">
                    {/* Capacity */}
                    <div className="flex items-center justify-between">
                      <Label className="text-sm font-medium">Capacity (kg)</Label>
                      {editingField === "capacity" ? (
                        <div className="flex items-center space-x-2">
                          <Input
                            type="number"
                            value={editValues.capacity || ""}
                            onChange={(e) => setEditValues(prev => ({ ...prev, capacity: Number(e.target.value) }))}
                            className="w-24"
                          />
                          <Button size="sm" onClick={handleSaveEdit}>Save</Button>
                          <Button size="sm" variant="outline" onClick={handleCancelEdit}>Cancel</Button>
                        </div>
                      ) : (
                        <div className="flex items-center space-x-2">
                          <span className="text-sm">{selectedTruck.capacity.toLocaleString()}</span>
                          <Button size="sm" variant="ghost" onClick={() => handleEditField("capacity")}>
                            Edit
                          </Button>
                        </div>
                      )}
                    </div>

                    {/* Load Efficiency */}
                    <div className="flex items-center justify-between">
                      <Label className="text-sm font-medium">Load Efficiency (%)</Label>
                      {editingField === "load_efficiency" ? (
                        <div className="flex items-center space-x-2">
                          <Input
                            type="number"
                            value={editValues.load_efficiency || ""}
                            onChange={(e) => setEditValues(prev => ({ ...prev, load_efficiency: Number(e.target.value) }))}
                            className="w-24"
                          />
                          <Button size="sm" onClick={handleSaveEdit}>Save</Button>
                          <Button size="sm" variant="outline" onClick={handleCancelEdit}>Cancel</Button>
                        </div>
                      ) : (
                        <div className="flex items-center space-x-2">
                          <span className="text-sm">{selectedTruck.load_efficiency}%</span>
                          <Button size="sm" variant="ghost" onClick={() => handleEditField("load_efficiency")}>
                            Edit
                          </Button>
                        </div>
                      )}
                    </div>

                    {/* Fuel Efficiency */}
                    <div className="flex items-center justify-between">
                      <Label className="text-sm font-medium">Fuel Efficiency (L/100km)</Label>
                      {editingField === "fuel_efficiency" ? (
                        <div className="flex items-center space-x-2">
                          <Input
                            type="number"
                            step="0.1"
                            value={editValues.fuel_efficiency || ""}
                            onChange={(e) => setEditValues(prev => ({ ...prev, fuel_efficiency: Number(e.target.value) }))}
                            className="w-24"
                          />
                          <Button size="sm" onClick={handleSaveEdit}>Save</Button>
                          <Button size="sm" variant="outline" onClick={handleCancelEdit}>Cancel</Button>
                        </div>
                      ) : (
                        <div className="flex items-center space-x-2">
                          <span className="text-sm">{selectedTruck.fuel_efficiency} L/100km</span>
                          <Button size="sm" variant="ghost" onClick={() => handleEditField("fuel_efficiency")}>
                            Edit
                          </Button>
                        </div>
                      )}
                    </div>

                    {/* Truck Type */}
                    <div className="flex items-center justify-between">
                      <Label className="text-sm font-medium">Truck Type</Label>
                      <div className="flex items-center space-x-2">
                        {selectedTruck.truck_type === "Electric" && <TruckElectric className="w-4 h-4 text-green-500" />}
                        <Badge variant="secondary">{selectedTruck.truck_type}</Badge>
                      </div>
                    </div>

                    {/* Availability */}
                    <div className="flex items-center justify-between">
                      <Label className="text-sm font-medium">Status</Label>
                      <Badge variant={selectedTruck.availability === "Available" ? "default" : "secondary"}>
                        {selectedTruck.availability}
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Shipment Orders Table */}
        <Card className="bg-card">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center space-x-2">
                <Table2 className="w-5 h-5" />
                <span>Shipment Orders</span>
              </CardTitle>
              {shipmentOrders.length > 0 && (
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-muted-foreground">
                    Page {currentPage} of {totalPages}
                  </span>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {isLoadingOrders ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : shipmentOrders.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">No shipment orders found for this truck.</p>
              </div>
            ) : (
              <div className="space-y-4">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>S.No</TableHead>
                      <TableHead>Order ID</TableHead>
                      <TableHead>Pickup Point</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedOrders.map((order, index) => (
                      <TableRow key={order.id}>
                        <TableCell>{(currentPage - 1) * ordersPerPage + index + 1}</TableCell>
                        <TableCell className="font-medium">{order.order_id}</TableCell>
                        <TableCell>{order.pickup_point}</TableCell>
                        <TableCell>{new Date(order.date).toLocaleDateString()}</TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <Switch
                              checked={order.status === "reached"}
                              onCheckedChange={() => handleOrderStatusToggle(order.id, order.status)}
                            />
                            <span className="text-sm">
                              {order.status === "reached" ? "Reached" : "Not Reached"}
                            </span>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                      disabled={currentPage === 1}
                    >
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                      disabled={currentPage === totalPages}
                    >
                      Next
                    </Button>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col space-y-4 md:flex-row md:items-center md:justify-between md:space-y-0">
        <div className="flex items-center space-x-2">
          <LayoutGrid className="w-6 h-6" />
          <h2 className="text-2xl font-heading font-bold">Truck Management</h2>
        </div>
        
        {/* View Toggle */}
        <div className="flex items-center space-x-2">
          <Button
            variant={view === "grid" ? "default" : "outline"}
            size="sm"
            onClick={() => setView("grid")}
          >
            <Grid3x2 className="w-4 h-4 mr-2" />
            Grid
          </Button>
        </div>
      </div>

      {/* Search and Filter Bar */}
      <Card className="bg-card">
        <CardContent className="p-4">
          <div className="flex flex-col space-y-4 md:flex-row md:items-center md:space-y-0 md:space-x-4">
            <div className="flex-1">
              <Input
                placeholder="Search by truck number or type..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full"
              />
            </div>
            <div className="flex space-x-2">
              <Select value={sortBy} onValueChange={(value) => setSortBy(value as typeof sortBy)}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="truck_number">Truck Number</SelectItem>
                  <SelectItem value="availability">Availability</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterBy} onValueChange={(value) => setFilterBy(value as typeof filterBy)}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Filter by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Trucks</SelectItem>
                  <SelectItem value="Available">Available</SelectItem>
                  <SelectItem value="Not Available">Not Available</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Truck Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredAndSortedTrucks.map((truck) => (
          <Card 
            key={truck.id} 
            className="bg-card hover:shadow-lg transition-shadow cursor-pointer"
            onClick={() => handleTruckClick(truck)}
          >
            <CardContent className="p-4">
              <div className="space-y-4">
                <div className="relative">
                  <img
                    src={truck.image_url || "https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?w=400&h=250&fit=crop"}
                    alt={truck.truck_number}
                    className="w-full aspect-video object-cover rounded-lg"
                  />
                  <Badge 
                    className="absolute top-2 right-2"
                    variant={truck.availability === "Available" ? "default" : "secondary"}
                  >
                    {truck.availability}
                  </Badge>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold">{truck.truck_number}</h3>
                    {truck.truck_type === "Electric" && (
                      <TruckElectric className="w-4 h-4 text-green-500" />
                    )}
                  </div>
                  <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                    <Truck className="w-4 h-4" />
                    <span>{truck.truck_type}</span>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Capacity: {truck.capacity.toLocaleString()} kg
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Empty State */}
      {filteredAndSortedTrucks.length === 0 && (
        <div className="text-center py-12">
          <Truck className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground">No trucks found matching your criteria.</p>
        </div>
      )}

      {/* Add Truck FAB */}
      <Dialog open={isAddTruckOpen} onOpenChange={setIsAddTruckOpen}>
        <DialogTrigger asChild>
          <Button 
            className="fixed bottom-6 right-6 rounded-full w-14 h-14 shadow-lg"
            size="lg"
          >
            +
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add New Truck</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="truck_number">Truck Number</Label>
              <Input
                id="truck_number"
                value={addTruckForm.truck_number}
                onChange={(e) => setAddTruckForm(prev => ({ ...prev, truck_number: e.target.value }))}
                placeholder="e.g., TR004"
              />
            </div>
            <div>
              <Label htmlFor="truck_type">Truck Type</Label>
              <Select 
                value={addTruckForm.truck_type} 
                onValueChange={(value) => setAddTruckForm(prev => ({ ...prev, truck_type: value as typeof addTruckForm.truck_type }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Standard">Standard</SelectItem>
                  <SelectItem value="Electric">Electric</SelectItem>
                  <SelectItem value="Heavy Duty">Heavy Duty</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="capacity">Capacity (kg)</Label>
              <Input
                id="capacity"
                type="number"
                value={addTruckForm.capacity}
                onChange={(e) => setAddTruckForm(prev => ({ ...prev, capacity: Number(e.target.value) }))}
                placeholder="25000"
              />
            </div>
            <div>
              <Label htmlFor="load_efficiency">Load Efficiency (%)</Label>
              <Input
                id="load_efficiency"
                type="number"
                value={addTruckForm.load_efficiency}
                onChange={(e) => setAddTruckForm(prev => ({ ...prev, load_efficiency: Number(e.target.value) }))}
                placeholder="85"
              />
            </div>
            <div>
              <Label htmlFor="fuel_efficiency">Fuel Efficiency (L/100km)</Label>
              <Input
                id="fuel_efficiency"
                type="number"
                step="0.1"
                value={addTruckForm.fuel_efficiency}
                onChange={(e) => setAddTruckForm(prev => ({ ...prev, fuel_efficiency: Number(e.target.value) }))}
                placeholder="12.5"
              />
            </div>
            <div>
              <Label htmlFor="image_url">Image URL (optional)</Label>
              <Input
                id="image_url"
                value={addTruckForm.image_url}
                onChange={(e) => setAddTruckForm(prev => ({ ...prev, image_url: e.target.value }))}
                placeholder="https://images.unsplash.com/..."
              />
            </div>
            
            {isUploading && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span>Uploading...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <Progress value={uploadProgress} />
              </div>
            )}
            
            <div className="flex space-x-2 pt-4">
              <Button 
                onClick={handleAddTruck} 
                disabled={isUploading}
                className="flex-1"
              >
                {isUploading ? "Adding..." : "Add Truck"}
              </Button>
              <Button 
                variant="outline" 
                onClick={() => setIsAddTruckOpen(false)}
                disabled={isUploading}
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}