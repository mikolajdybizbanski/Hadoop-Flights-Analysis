// frontend/src/App.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, Tooltip, LineChart, Line, CartesianGrid, Legend } from 'recharts';
import './App.css';

export default function App() {
  const [view, setView] = useState('airlines');
  const [data, setData] = useState([]);
  const [origin, setOrigin] = useState('');
  const [dest, setDest] = useState('');
  const [recResult, setRecResult] = useState(null);

  useEffect(() => {
    if (view !== 'recommend') {
      axios.get(`http://localhost:5000/api/${view}`)
        .then(res => setData(res.data))
        .catch(err => console.error(err));
    }
  }, [view]);

  const handleRecommend = (e) => {
    e.preventDefault();
    axios.get(`http://localhost:5000/api/recommend?origin=${origin}&dest=${dest}`)
      .then(res => setRecResult(res.data));
  };

  const navItems = [
    { id: 'airlines',      label: 'Airline punctuality' },
    { id: 'seasons',       label: 'Seasonality' },
    { id: 'cancellations', label: 'Cancellations' },
    { id: 'airports',      label: 'Top airports' },
    { id: 'efficiency',    label: 'Speed vs distance' },
    { id: 'causes',        label: 'Delay causes' },
  ];

  const W = 860, H = 320;

  return (
    <div className="app">
      <header className="app-header">
        <h1>Aviation Big Data Explorer</h1>
        <div className="subtitle">Flight delay and cancellation analysis</div>
      </header>

      <nav className="nav">
        {navItems.map(({ id, label }) => (
          <button key={id} className={view === id ? 'active' : ''} onClick={() => setView(id)}>
            {label}
          </button>
        ))}
        <button className={`btn-ai${view === 'recommend' ? ' active' : ''}`} onClick={() => setView('recommend')}>
          Flight recommender
        </button>
        <button className={`btn-raw${view === 'raw' ? ' active' : ''}`} onClick={() => setView('raw')}>
          Raw data
        </button>
      </nav>

      <main>
        {view === 'airlines' && (
          <div className="section-card">
            <h2>Average delays by airline</h2>
            <div className="chart-wrap">
              <BarChart width={W} height={H} data={data}>
                <XAxis dataKey="AIRLINE" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="avg_arr_delay" name="Arrival (min)" fill="#4a90d9" radius={[2,2,0,0]} />
                <Bar dataKey="avg_dep_delay" name="Departure (min)" fill="#b0c8e8" radius={[2,2,0,0]} />
              </BarChart>
            </div>
          </div>
        )}

        {view === 'seasons' && (
          <div className="section-card">
            <h2>Average delays by month</h2>
            <div className="chart-wrap">
              <LineChart width={W} height={H} data={data}>
                <XAxis dataKey="MONTH" />
                <YAxis />
                <Tooltip />
                <CartesianGrid strokeDasharray="3 3" />
                <Line type="monotone" dataKey="avg_arrival_delay" name="Avg. delay (min)" stroke="#4a90d9" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </div>
          </div>
        )}

        {view === 'cancellations' && (
          <div className="section-card">
            <h2>Cancellations by day of week</h2>
            <div className="chart-wrap">
              <BarChart width={W} height={H} data={data}>
                <XAxis dataKey="DAY_OF_WEEK" tickFormatter={d => ['','Mon','Tue','Wed','Thu','Fri','Sat','Sun'][d] || d} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="total_cancellations" name="Cancellations" fill="#e07b54" radius={[2,2,0,0]} />
              </BarChart>
            </div>
          </div>
        )}

        {view === 'airports' && (
          <div className="section-card">
            <h2>Busiest airports (top 10)</h2>
            <div className="chart-wrap">
              <BarChart width={W} height={H} data={data}>
                <XAxis dataKey="ORIGIN_AIRPORT" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" name="Departures" fill="#5aaa7a" radius={[2,2,0,0]} />
              </BarChart>
            </div>
          </div>
        )}

        {view === 'efficiency' && (
          <div className="section-card">
            <h2>Flight distance vs average speed</h2>
            <div className="chart-wrap">
              <LineChart width={W} height={H} data={data}>
                <XAxis dataKey="DISTANCE" />
                <YAxis />
                <Tooltip />
                <CartesianGrid strokeDasharray="3 3" />
                <Line type="monotone" dataKey="avg_speed" name="Speed (mph)" stroke="#7c6fcd" strokeWidth={2} dot={false} />
              </LineChart>
            </div>
            <p className="chart-note">Longer routes allow aircraft to reach a higher average cruising speed.</p>
          </div>
        )}

        {view === 'causes' && data.length > 0 && (
          <div className="section-card">
            <h2>Delay causes (total minutes)</h2>
            <div className="chart-wrap">
              <BarChart width={W} height={H} data={data}>
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="Weather"      name="Weather"          fill="#4a90d9" radius={[2,2,0,0]} />
                <Bar dataKey="Airline"      name="Airline"          fill="#e07b54" radius={[2,2,0,0]} />
                <Bar dataKey="AirSystem"    name="Air system"       fill="#f0c040" radius={[2,2,0,0]} />
                <Bar dataKey="Security"     name="Security"         fill="#5aaa7a" radius={[2,2,0,0]} />
                <Bar dataKey="LateAircraft" name="Late aircraft"    fill="#7c6fcd" radius={[2,2,0,0]} />
              </BarChart>
            </div>
          </div>
        )}

        {view === 'recommend' && (
          <div className="section-card">
            <h2>Find the best airline for a route</h2>
            <form className="recommend-form" onSubmit={handleRecommend}>
              <input type="text" placeholder="From (e.g. LAX)" value={origin} onChange={e => setOrigin(e.target.value)} required />
              <input type="text" placeholder="To (e.g. JFK)"   value={dest}   onChange={e => setDest(e.target.value)}   required />
              <button type="submit">Search</button>
            </form>

            {recResult?.recommendedCarrier && (
              <div className="result-card">
                <h3>Best choice: {recResult.recommendedCarrier.AIRLINE}</h3>
                <div className="result-stat">
                  <span className="label">Avg. delay</span>
                  <span className="value">{recResult.recommendedCarrier.avg_delay} min</span>
                </div>
                <div className="result-stat">
                  <span className="label">Cancellation risk</span>
                  <span className="value">{recResult.recommendedCarrier.cancellation_rate}%</span>
                </div>
              </div>
            )}
            {recResult?.message && <p className="error-msg">{recResult.message}</p>}
          </div>
        )}

        {view === 'raw' && (
          <div className="section-card">
            <h2>Sample of 100 flights</h2>
            <div className="raw-table-wrap">
              <table className="raw-table">
                <thead>
                  <tr>
                    <th>Airline</th>
                    <th>Flight no.</th>
                    <th>From</th>
                    <th>To</th>
                    <th>Dep. delay</th>
                    <th>Arr. delay</th>
                  </tr>
                </thead>
                <tbody>
                  {data.map((row, i) => (
                    <tr key={i}>
                      <td>{row.AIRLINE}</td>
                      <td>{row.FLIGHT_NUMBER}</td>
                      <td>{row.ORIGIN_AIRPORT}</td>
                      <td>{row.DESTINATION_AIRPORT}</td>
                      <td className={row.DEPARTURE_DELAY > 0 ? 'delay-positive' : 'delay-negative'}>{row.DEPARTURE_DELAY} min</td>
                      <td className={row.ARRIVAL_DELAY   > 0 ? 'delay-positive' : 'delay-negative'}>{row.ARRIVAL_DELAY}   min</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}