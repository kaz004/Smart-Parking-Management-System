import { Link } from 'react-router-dom';

function Home() {
  return (
    <main className="page home">
      <div>
        <h1>See which parking spaces are free</h1>
        <p className="lead">
          One camera watches the car park and counts empty spaces. Another reads number plates and logs who comes and goes.
        </p>
        <div className="actions">
          <Link className="button primary" to="/reports">Show free spaces</Link>
          <Link className="button" to="/scans">Scan a plate</Link>
        </div>
      </div>
      <figure>
        <img src="/car-park.jpg" width="1100" height="720" alt="Car park from above. Free spaces are outlined in green and taken ones in red." />
        <figcaption><b>16 of 70 spaces free</b> in this sample picture, as counted by the parking server</figcaption>
      </figure>
    </main>
  );
}

export default Home;
