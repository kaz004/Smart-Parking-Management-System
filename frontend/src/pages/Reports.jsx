import { useEffect, useRef, useState } from 'react';
import io from 'socket.io-client';
import './Reports.css';

const FRAME_INTERVAL_MS = 500;

function Reports() {
  const videoRef = useRef(null);
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let stream;
    let closed = false;
    const canvas = document.createElement('canvas');
    const socket = io('http://localhost:5003');

    socket.on('connect', () => setError(''));
    socket.on('connect_error', () => setError('The parking server is not running (port 5003).'));
    socket.on('free spaces', setReport);

    navigator.mediaDevices
      .getUserMedia({ video: { width: { ideal: 1100 }, height: { ideal: 720 } } })
      .then((media) => {
        if (closed) return media.getTracks().forEach((track) => track.stop());
        stream = media;
        videoRef.current.srcObject = media;
      })
      .catch(() => setError('Allow camera access to see free spaces.'));

    const interval = setInterval(() => {
      const video = videoRef.current;
      if (!socket.connected || !video?.videoWidth) return;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      canvas.getContext('2d').drawImage(video, 0, 0);
      socket.emit('video frame', { frame: canvas.toDataURL('image/jpeg').split(',')[1] });
    }, FRAME_INTERVAL_MS);

    return () => {
      closed = true;
      clearInterval(interval);
      stream?.getTracks().forEach((track) => track.stop());
      socket.disconnect();
    };
  }, []);

  return (
    <div className="reports-container">
      <video ref={videoRef} autoPlay muted playsInline className="video-cam" />
      {report && <img src={`data:image/jpeg;base64,${report.image}`} alt="Car park with free spaces outlined in green" className="processed-cam" />}
      <h1 className="free-space-text">
        Free parking spaces: {report ? `${report.freeSpaces} of ${report.totalSpaces}` : 'waiting for camera'}
      </h1>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}

export default Reports;
