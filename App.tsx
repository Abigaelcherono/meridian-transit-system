import { useEffect, useState } from "react";
import { Activity, BusFront, CalendarDays, ChevronRight, ClipboardList, Luggage as LuggageIcon, Menu, RefreshCw, Route, Truck, X } from "lucide-react";
import { api } from "./api";
import type { Dashboard, Vehicle, Trip, Luggage } from "./types";

type Page = "Overview" | "Vehicles" | "Trips" | "Luggage" | "Dispatch";

const nav: { label: Page; icon: typeof Activity }[] = [
  { label: "Overview", icon: Activity },
  { label: "Vehicles", icon: BusFront },
  { label: "Trips", icon: Route },
  { label: "Luggage", icon: LuggageIcon },
  { label: "Dispatch", icon: ClipboardList },
];

function formatDate(value: string) {
  return new Date(value).toLocaleString("en-KE", { dateStyle: "medium", timeStyle: "short" });
}
function Status({ value }: { value: string }) {
  return <span className={`status status-${value}`}>{value.replaceAll("_", " ")}</span>;
}

export default function App() {
  const [page, setPage] = useState<Page>("Overview");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [luggage, setLuggage] = useState<Luggage[]>([]);
  const [jobs, setJobs] = useState<any[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  async function loadAll() {
    setError("");
    try {
      const [d, v, t, l, j] = await Promise.all([
        api.dashboard(), api.vehicles(), api.trips(), api.luggage(), api.dispatchJobs()
      ]);
      setDashboard(d); setVehicles(v); setTrips(t); setLuggage(l); setJobs(j);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load data. Is the API running?");
    } finally { setLoading(false); }
  }
  useEffect(() => { loadAll(); }, []);

  async function run(action: () => Promise<unknown>) {
    setBusy(true); setError("");
    try { await action(); await loadAll(); }
    catch (err) { setError(err instanceof Error ? err.message : "Action failed"); }
    finally { setBusy(false); }
  }

  const sidebar = (
    <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
      <div className="brand">
        <div className="brand-mark"><Route size={21} /></div>
        <div><strong>MERIDIAN</strong><span>TRANSIT OPERATIONS</span></div>
        <button className="icon-button mobile-close" onClick={() => setMobileOpen(false)} aria-label="Close menu"><X /></button>
      </div>
      <div className="nav-label">WORKSPACE</div>
      <nav>
        {nav.map(item => {
          const Icon = item.icon;
          return <button key={item.label} className={`nav-item ${page === item.label ? "active" : ""}`}
            onClick={() => { setPage(item.label); setMobileOpen(false); }}>
            <Icon size={18} /><span>{item.label}</span>{page === item.label && <ChevronRight size={15} />}
          </button>;
        })}
      </nav>
      <div className="sidebar-bottom">
        <div className="system-indicator"><span className="dot" /> API workspace</div>
        <small>MERIDIAN TRANSIT · MVP</small>
      </div>
    </aside>
  );

  return <div className="app-shell">
    {sidebar}
    {mobileOpen && <button className="scrim" onClick={() => setMobileOpen(false)} aria-label="Close navigation" />}
    <main className="main">
      <header className="topbar">
        <div className="topbar-left">
          <button className="icon-button mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Open menu"><Menu /></button>
          <div><div className="eyebrow">OPERATIONS / {page.toUpperCase()}</div><h1>{page === "Overview" ? "Operations overview" : page}</h1></div>
        </div>
        <div className="top-actions">
          <span className="live-label"><span className="dot" /> SYSTEM MONITOR</span>
          <button className="refresh-button" onClick={loadAll}><RefreshCw size={15} /> Refresh</button>
        </div>
      </header>

      <div className="content">
        {error && <div className="alert"><strong>Something needs attention:</strong> {error}</div>}
        {loading ? <div className="loading">Loading operations data…</div> : <>
          {page === "Overview" && dashboard && <Overview dashboard={dashboard} trips={trips} />}
          {page === "Vehicles" && <Vehicles vehicles={vehicles} onCreate={data => run(() => api.createVehicle(data))} />}
          {page === "Trips" && <Trips trips={trips} vehicles={vehicles} busy={busy} onCreate={data => run(() => api.createTrip(data))} onAction={(id, action) => run(() => api.tripAction(id, action))} />}
          {page === "Luggage" && <LuggagePage luggage={luggage} trips={trips} onCreate={data => run(() => api.createLuggage(data))} onStatus={(id, status) => run(() => api.updateLuggage(id, status))} />}
          {page === "Dispatch" && <Dispatch jobs={jobs} busy={busy} onRun={() => run(() => api.dispatchCheck())} />}
        </>}
      </div>
      <footer>Meridian Transit <span>·</span> Transport operations workspace <span>·</span> Development environment</footer>
    </main>
  </div>;
}

function PageHeading({ title, description, action }: { title: string; description: string; action?: React.ReactNode }) {
  return <div className="section-heading"><div><h2>{title}</h2><p>{description}</p></div>{action}</div>;
}
function Metric({ label, value, detail, icon: Icon }: { label: string; value: number; detail: string; icon: typeof Activity }) {
  return <div className="metric-card"><div className="metric-top"><span>{label}</span><Icon size={18} /></div><div className="metric-value">{value}</div><div className="metric-detail">{detail}</div></div>;
}
function Overview({ dashboard, trips }: { dashboard: Dashboard; trips: Trip[] }) {
  return <>
    <div className="welcome-row"><div><div className="eyebrow">SATURDAY · OPERATIONS SNAPSHOT</div><h2>Good day, dispatcher.</h2><p>Here is what is happening across your fleet.</p></div><div className="snapshot"><span className="dot" /> LIVE DATA FROM API</div></div>
    <div className="metrics">
      <Metric label="Total vehicles" value={dashboard.vehicles_total} detail={`${dashboard.vehicles_available} currently available`} icon={BusFront} />
      <Metric label="Vehicles on road" value={dashboard.vehicles_on_road} detail="Currently marked on trip" icon={Truck} />
      <Metric label="Scheduled trips" value={dashboard.trips_scheduled} detail={`${dashboard.trips_in_progress} trips in progress`} icon={CalendarDays} />
      <Metric label="Luggage records" value={dashboard.luggage_total} detail={`${dashboard.luggage_in_transit} in transit`} icon={LuggageIcon} />
    </div>
    <section className="panel">
      <PageHeading title="Trip activity" description="Recently created trips and their current operational status." />
      <TripTable trips={trips.slice(0, 6)} />
    </section>
    <div className="info-strip"><div className="info-icon"><Activity size={19}/></div><div><strong>Operations data is connected</strong><p>Dashboard figures are retrieved from the Django API and stored in PostgreSQL.</p></div></div>
  </>;
}

function Vehicles({ vehicles, onCreate }: { vehicles: Vehicle[]; onCreate: (data: Partial<Vehicle>) => void }) {
  const [plate, setPlate] = useState(""); const [model, setModel] = useState("");
  const [capacity, setCapacity] = useState("14"); const [driver, setDriver] = useState("");
  return <>
    <PageHeading title="Fleet registry" description="Register vehicles and monitor their operational availability." />
    <section className="panel form-panel">
      <h3>Register a vehicle</h3>
      <form className="form-grid" onSubmit={e => { e.preventDefault(); onCreate({ plate_number: plate, model, capacity: Number(capacity), driver_name: driver }); setPlate(""); setModel(""); setDriver(""); }}>
        <Field label="Registration plate"><input required value={plate} onChange={e => setPlate(e.target.value.toUpperCase())} placeholder="KDA 123A" /></Field>
        <Field label="Vehicle model"><input required value={model} onChange={e => setModel(e.target.value)} placeholder="Toyota Hiace" /></Field>
        <Field label="Passenger capacity"><input type="number" min="1" required value={capacity} onChange={e => setCapacity(e.target.value)} /></Field>
        <Field label="Driver name"><input value={driver} onChange={e => setDriver(e.target.value)} placeholder="Driver full name" /></Field>
        <button className="primary-button form-submit">Add vehicle</button>
      </form>
    </section>
    <section className="panel"><PageHeading title="Registered vehicles" description={`${vehicles.length} vehicle records`} />
      <div className="table-wrap"><table><thead><tr><th>VEHICLE</th><th>TYPE</th><th>DRIVER</th><th>CAPACITY</th><th>STATUS</th></tr></thead><tbody>
        {vehicles.map(v => <tr key={v.id}><td><strong>{v.plate_number}</strong><small>{v.model}</small></td><td>{v.vehicle_type}</td><td>{v.driver_name || "—"}</td><td>{v.capacity} seats</td><td><Status value={v.status}/></td></tr>)}
        {!vehicles.length && <EmptyRow cols={5} />}
      </tbody></table></div>
    </section>
  </>;
}

function Trips({ trips, vehicles, busy, onCreate, onAction }: { trips: Trip[]; vehicles: Vehicle[]; busy: boolean; onCreate: (data: Record<string, unknown>) => void; onAction: (id: number, action: "depart" | "arrive") => void }) {
  const [vehicle, setVehicle] = useState(""); const [origin, setOrigin] = useState(""); const [destination, setDestination] = useState("");
  const [departure, setDeparture] = useState(""); const [arrival, setArrival] = useState("");
  return <>
    <PageHeading title="Trip scheduling" description="Create routes, assign vehicles and record trip progress." />
    <section className="panel form-panel"><h3>Schedule a trip</h3>
      <form className="form-grid" onSubmit={e => { e.preventDefault(); onCreate({ vehicle: Number(vehicle), origin, destination, scheduled_departure: new Date(departure).toISOString(), scheduled_arrival: new Date(arrival).toISOString() }); }}>
        <Field label="Vehicle"><select required value={vehicle} onChange={e => setVehicle(e.target.value)}><option value="">Select vehicle</option>{vehicles.map(v => <option key={v.id} value={v.id}>{v.plate_number} · {v.model}</option>)}</select></Field>
        <Field label="Origin"><input required value={origin} onChange={e => setOrigin(e.target.value)} placeholder="Nairobi" /></Field>
        <Field label="Destination"><input required value={destination} onChange={e => setDestination(e.target.value)} placeholder="Nakuru" /></Field>
        <Field label="Scheduled departure"><input required type="datetime-local" value={departure} onChange={e => setDeparture(e.target.value)} /></Field>
        <Field label="Scheduled arrival"><input required type="datetime-local" value={arrival} onChange={e => setArrival(e.target.value)} /></Field>
        <button className="primary-button form-submit" disabled={!vehicles.length}>Schedule trip</button>
      </form>
      {!vehicles.length && <p className="form-hint">Register a vehicle before scheduling a trip.</p>}
    </section>
    <section className="panel"><PageHeading title="Departure & arrival board" description={`${trips.length} scheduled and historical trips`} />
      <div className="table-wrap"><table><thead><tr><th>TRIP</th><th>ROUTE</th><th>VEHICLE</th><th>DEPARTURE</th><th>ARRIVAL</th><th>STATUS / ACTION</th></tr></thead><tbody>
        {trips.map(t => <tr key={t.id}><td><strong>{t.reference}</strong></td><td>{t.origin} → {t.destination}</td><td>{t.vehicle_plate || `#${t.vehicle}`}</td><td>{formatDate(t.scheduled_departure)}</td><td>{formatDate(t.scheduled_arrival)}</td><td><Status value={t.status}/><div className="row-action">{t.status === "scheduled" || t.status === "boarding" ? <button disabled={busy} onClick={() => onAction(t.id, "depart")}>Depart</button> : t.status === "departed" ? <button disabled={busy} onClick={() => onAction(t.id, "arrive")}>Mark arrived</button> : null}</div></td></tr>)}
        {!trips.length && <EmptyRow cols={6} />}
      </tbody></table></div>
    </section>
  </>;
}

function LuggagePage({ luggage, trips, onCreate, onStatus }: { luggage: Luggage[]; trips: Trip[]; onCreate: (data: Record<string, unknown>) => void; onStatus: (id: number, status: string) => void }) {
  const [trip, setTrip] = useState(""); const [passenger, setPassenger] = useState(""); const [phone, setPhone] = useState(""); const [type, setType] = useState("large");
  const [weight, setWeight] = useState("");
  return <>
    <PageHeading title="Luggage manifest" description="Register passenger baggage and track every handling stage." />
    <section className="panel form-panel"><h3>Capture luggage</h3>
      <form className="form-grid" onSubmit={e => { e.preventDefault(); onCreate({ trip: Number(trip), passenger_name: passenger, passenger_phone: phone, bag_type: type, weight_kg: weight || null }); setPassenger(""); setPhone(""); setWeight(""); }}>
        <Field label="Associated trip"><select required value={trip} onChange={e => setTrip(e.target.value)}><option value="">Select trip</option>{trips.map(t => <option key={t.id} value={t.id}>{t.reference} · {t.origin} to {t.destination}</option>)}</select></Field>
        <Field label="Passenger name"><input required value={passenger} onChange={e => setPassenger(e.target.value)} placeholder="Passenger full name" /></Field>
        <Field label="Passenger phone"><input value={phone} onChange={e => setPhone(e.target.value)} placeholder="+254..." /></Field>
        <Field label="Bag type"><select value={type} onChange={e => setType(e.target.value)}><option value="small">Small bag</option><option value="large">Large suitcase</option><option value="other">Other</option></select></Field>
        <Field label="Weight (kg)"><input type="number" min="0" step="0.01" value={weight} onChange={e => setWeight(e.target.value)} placeholder="e.g. 12.5" /></Field>
        <button className="primary-button form-submit" disabled={!trips.length}>Generate luggage tag</button>
      </form>
      {!trips.length && <p className="form-hint">Create a trip before registering luggage.</p>}
    </section>
    <section className="panel"><PageHeading title="Luggage records" description="Use the status selector to record baggage handling progress." />
      <div className="table-wrap"><table><thead><tr><th>TAG CODE</th><th>PASSENGER</th><th>TRIP</th><th>BAG</th><th>WEIGHT</th><th>STATUS</th></tr></thead><tbody>
        {luggage.map(b => <tr key={b.id}><td><strong className="mono">{b.tag_code}</strong></td><td>{b.passenger_name}<small>{b.passenger_phone}</small></td><td>{b.trip_reference || `#${b.trip}`}</td><td>{b.bag_type}</td><td>{b.weight_kg ? `${b.weight_kg} kg` : "—"}</td><td><select className="status-select" value={b.status} onChange={e => onStatus(b.id, e.target.value)}><option value="checked_in">Checked in</option><option value="loaded">Loaded</option><option value="in_transit">In transit</option><option value="offloaded">Offloaded</option><option value="claimed">Claimed</option></select></td></tr>)}
        {!luggage.length && <EmptyRow cols={6} />}
      </tbody></table></div>
    </section>
  </>;
}

function Dispatch({ jobs, busy, onRun }: { jobs: any[]; busy: boolean; onRun: () => void }) {
  return <>
    <PageHeading title="Dispatch queue" description="Background task execution records handled by Celery and Redis."
      action={<button className="primary-button" disabled={busy} onClick={onRun}>Run readiness check</button>} />
    <div className="info-strip"><div className="info-icon"><Activity size={19}/></div><div><strong>Asynchronous processing</strong><p>The readiness check is queued through Redis and executed by the Celery worker.</p></div></div>
    <section className="panel"><PageHeading title="Task history" description={`${jobs.length} recorded background jobs`} />
      <div className="table-wrap"><table><thead><tr><th>TASK</th><th>STATUS</th><th>DETAIL</th><th>CREATED</th></tr></thead><tbody>
        {jobs.map(job => <tr key={job.id}><td><strong>{job.task_name}</strong></td><td><Status value={job.status}/></td><td>{job.detail || "Awaiting worker…"}</td><td>{formatDate(job.created_at)}</td></tr>)}
        {!jobs.length && <EmptyRow cols={4} />}
      </tbody></table></div>
    </section>
  </>;
}
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="field"><span>{label}</span>{children}</label>;
}
function EmptyRow({ cols }: { cols: number }) {
  return <tr><td colSpan={cols} className="empty-cell">No records yet. Add your first record using the form above.</td></tr>;
}
function TripTable({ trips }: { trips: Trip[] }) {
  return <div className="table-wrap"><table><thead><tr><th>TRIP REFERENCE</th><th>ROUTE</th><th>VEHICLE</th><th>SCHEDULED DEPARTURE</th><th>STATUS</th></tr></thead><tbody>
    {trips.map(t => <tr key={t.id}><td><strong>{t.reference}</strong></td><td>{t.origin} → {t.destination}</td><td>{t.vehicle_plate || `#${t.vehicle}`}</td><td>{formatDate(t.scheduled_departure)}</td><td><Status value={t.status}/></td></tr>)}
    {!trips.length && <EmptyRow cols={5} />}
  </tbody></table></div>;
}
