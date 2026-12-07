export type Vehicle = {
  id: number; plate_number: string; model: string; vehicle_type: string;
  capacity: number; driver_name: string; status: string;
};
export type Trip = {
  id: number; reference: string; vehicle: number; vehicle_plate?: string;
  origin: string; destination: string; scheduled_departure: string;
  scheduled_arrival: string; passenger_count: number; status: string;
};
export type Luggage = {
  id: number; tag_code: string; trip: number; trip_reference?: string;
  passenger_name: string; bag_type: string; weight_kg: string | null; status: string;
};
export type Dashboard = {
  vehicles_total: number; vehicles_on_road: number; vehicles_available: number;
  trips_scheduled: number; trips_in_progress: number; luggage_total: number;
  luggage_in_transit: number; recent_trips: Trip[];
};
