import React, { useRef, useState, useEffect } from 'react';
import Webcam from "react-webcam";
import axios from 'axios';

const LicensePlateScanner = () => {
    const webcamRef = useRef(null);
    const [result, setResult] = useState(null);
    const [licensePlate, setLicensePlate] = useState('');
    const [error, setError] = useState(null);
    const [saved, setSaved] = useState(false);
    const [name, setName] = useState('');
    const [inOut, setInOut] = useState('');
    const [time, setTime] = useState(new Date().toLocaleTimeString());
    const [date, setDate] = useState(new Date().toLocaleDateString());

    useEffect(() => {
        const timer = setInterval(() => {
            setTime(new Date().toLocaleTimeString());
            setDate(new Date().toLocaleDateString());
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    const handleSave = (event) => {
        event.preventDefault();
        setSaved(false);
        axios.post('http://127.0.0.1:5002/save', { name, inOut, licensePlate, time, date })
            .then(() => {
                setError(null);
                setSaved(true);
                setName('');
                setLicensePlate('');
            })
            .catch((error) => setError(error.response?.data?.error || 'Could not save. Is the records server running (port 5002)?'));
    };

    const addLicensePlate = () => {
        setLicensePlate(result || '');
    };

    const takeScreenshotAndScan = React.useCallback(() => {
        const screenshot = webcamRef.current.getScreenshot();
        if (!screenshot) {
            setError('Allow camera access first.');
            return;
        }
        const base64Response = screenshot.split(',')[1];
        const blob = atob(base64Response);
        let array = [];
        for(let i = 0; i < blob.length; i++) {
            array.push(blob.charCodeAt(i));
        }
        let file = new Blob([new Uint8Array(array)], {type: 'image/jpeg'});
        const data = new FormData();
        data.append('image', file);

        axios.post('http://127.0.0.1:5001/scan', data, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        })
        .then(function (response) {
            setResult(response.data.license_plates[0]);
            setError(null);
        })
        .catch(function (error) {
            setError(error.response?.data?.error || 'Could not scan. Is the plate server running (port 5001)?');
            setResult(null);
        });
    }, [webcamRef]);

    return (
        <main className="page">
            <h1>Scan a plate</h1>
            <div className="columns">
                <section className="card">
                    <div className="camera">
                        <Webcam audio={false} ref={webcamRef} screenshotFormat="image/jpeg" videoConstraints={{ width: 640, height: 480 }} />
                    </div>
                    <div className="actions">
                        <button type="button" className="button primary" onClick={takeScreenshotAndScan}>Scan plate</button>
                        <button type="button" className="button" onClick={addLicensePlate} disabled={!result}>Use this plate</button>
                    </div>
                    {result && <p className="plate" role="status">{result}</p>}
                    {error && <p className="message error" role="alert">{error}</p>}
                </section>
                <form className="card form" onSubmit={handleSave}>
                    <h2>New entry</h2>
                    <label>
                        Name
                        <input type="text" value={name} onChange={(e) => setName(e.target.value)} required />
                    </label>
                    <label>
                        Direction
                        <select value={inOut} onChange={(e) => setInOut(e.target.value)} required>
                            <option value="">Choose one</option>
                            <option value="in">Coming in</option>
                            <option value="out">Going out</option>
                        </select>
                    </label>
                    <label>
                        Number plate
                        <input type="text" value={licensePlate} placeholder="Scan a plate to fill this in" readOnly />
                    </label>
                    <div className="pair">
                        <label>Time<input type="text" value={time} readOnly /></label>
                        <label>Date<input type="text" value={date} readOnly /></label>
                    </div>
                    <button type="submit" className="button primary" disabled={!licensePlate}>Save entry</button>
                    {saved && <p role="status">Entry saved</p>}
                </form>
            </div>
        </main>
    );
};

export default LicensePlateScanner;
