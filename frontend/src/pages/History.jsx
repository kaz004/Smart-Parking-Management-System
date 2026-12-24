/* eslint-disable react/prop-types */
import { useEffect, useState } from 'react';
import axios from 'axios';

function Entries({ title, rows }) {
  return (
    <section className="card">
      <h2>{title}</h2>
      {rows.length === 0 ? (
        <p className="message">No entries yet</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Name</th><th>Number plate</th><th>Time</th><th>Date</th></tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={index}>
                  <td>{row.name}</td>
                  <td>{row.licensePlate}</td>
                  <td>{row.time}</td>
                  <td>{row.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function History() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    axios.get('http://127.0.0.1:5002/data').then((response) => setData(response.data)).catch(() => setError(true));
  }, []);

  return (
    <main className="page">
      <h1>History</h1>
      {error && <p className="message error" role="alert">Could not load entries. Start the records server (port 5002) and reload.</p>}
      {!error && !data && <p className="message">Loading entries</p>}
      {data && (
        <div className="columns">
          <Entries title="Coming in" rows={data.in} />
          <Entries title="Going out" rows={data.out} />
        </div>
      )}
    </main>
  );
}

export default History;
