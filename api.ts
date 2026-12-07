import type { Dashboard, Vehicle, Trip, Luggage } from "./types";

const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:8000/api").replace(/\/$/, "");

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.detail || Object.values(body).flat().join(" ") || `Request failed (${response.status})`);
  }
  return response.json() as Promise<T>;
}

export const api = {
  dashboard: () => request<Dashboard>("/dashboard/"),
  vehicles: () => request<Vehicle[]>("/vehicles/"),
  createVehicle: (data: Partial<Vehicle>) => request<Vehicle>("/vehicles/", { method: "POST", body: JSON.stringify(data) }),
  trips: () => request<Trip[]>("/trips/"),
  createTrip: (data: Record<string, unknown>) => request<Trip>("/trips/", { method: "POST", body: JSON.stringify(data) }),
  tripAction: (id: number, action: "depart" | "arrive") => request<Trip>(`/trips/${id}/${action}/`, { method: "POST" }),
  luggage: () => request<Luggage[]>("/luggage/"),
  createLuggage: (data: Record<string, unknown>) => request<Luggage>("/luggage/", { method: "POST", body: JSON.stringify(data) }),
  updateLuggage: (id: number, status: string) => request<Luggage>(`/luggage/${id}/`, { method: "PATCH", body: JSON.stringify({ status }) }),
  dispatchJobs: () => request<any[]>("/dispatch-jobs/"),
  dispatchCheck: () => request<{ job_id: number }>("/dispatch-check/", { method: "POST" }),
};
