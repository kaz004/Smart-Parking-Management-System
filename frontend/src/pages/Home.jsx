import { Link } from 'react-router-dom';

function Home() {
  return (
    <div className="home">
      <h1>Smart Parking</h1>
      <p>Count free spaces from a camera, read number plates and keep an entry and exit log.</p>
      <p>
        <Link to="/reports">Free spaces</Link> · <Link to="/scans">Scan a plate</Link> · <Link to="/History">History</Link>
      </p>
    </div>
  );
}

export default Home;
