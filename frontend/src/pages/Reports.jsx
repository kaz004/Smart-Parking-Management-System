import { useEffect, useRef, useState } from 'react';
import io from 'socket.io-client';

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
    <main className="page">
      <h1>Free spaces</h1>
      <p className="count" role="status">
        {report ? report.freeSpaces : '–'} <small>{report ? `of ${report.totalSpaces}` : 'waiting for the camera'}</small>
      </p>
      {error && <p className="message error" role="alert">{error}</p>}
      <video ref={videoRef} autoPlay muted playsInline className="hidden" />
      <div className="camera wide">
        {report && <img src={`data:image/jpeg;base64,${report.image}`} alt="Car park with free spaces outlined in green" />}
      </div>
    </main>
  );
}

export default Reports;
