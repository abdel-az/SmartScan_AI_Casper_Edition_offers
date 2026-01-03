import React, { useEffect, useState } from 'react';
import Header from './components/Header';
import ScanSection from './components/ScanSection';
import SecurityPanel from './components/SecurityPanel';
import './App.css'; // We will propose changes to this file next

function App() {
    const [scanResult, setScanResult] = useState(null);
    const [scanStatus, setScanStatus] = useState('Idle'); // Idle | Scanning | Done

    // Ignore noisy ResizeObserver errors from third-party components (e.g., Monaco)
    useEffect(() => {
        const resizeObserverMessage = (msg) =>
            typeof msg === 'string' &&
            (msg.includes('ResizeObserver loop limit exceeded') ||
                msg.includes('ResizeObserver loop completed with undelivered notifications'));

        const removeOverlay = () => {
            const overlay = document.getElementById('webpack-dev-server-client-overlay');
            if (overlay?.parentNode) {
                overlay.parentNode.removeChild(overlay);
            }
            const overlayIframe = document.querySelector('iframe#webpack-dev-server-client-overlay');
            if (overlayIframe?.parentNode) {
                overlayIframe.parentNode.removeChild(overlayIframe);
            }
        };

        const errorHandler = (event) => {
            if (resizeObserverMessage(event?.message)) {
                event.preventDefault();
                event.stopImmediatePropagation();
                removeOverlay();
            }
        };

        const unhandledRejectionHandler = (event) => {
            if (resizeObserverMessage(event?.reason?.message)) {
                event.preventDefault();
                event.stopImmediatePropagation();
                removeOverlay();
            }
        };

        window.addEventListener('error', errorHandler, true);
        window.addEventListener('unhandledrejection', unhandledRejectionHandler, true);

        return () => {
            window.removeEventListener('error', errorHandler, true);
            window.removeEventListener('unhandledrejection', unhandledRejectionHandler, true);
        };
    }, []);

    const handleScanStart = () => {
        setScanStatus('Scanning');
        setScanResult(null);
    };

    const handleScanComplete = (results) => {
        setScanResult(results);
        setScanStatus('Done');
    };

    return (
        // The 'app' container can set a global background and font styles
        <div className="app">
            <Header />

            <div className="status-bar">
                <div className="status-brand">
                    <span className={`status-dot status-${scanStatus.toLowerCase()}`} />
                    <div>
                        <div className="status-title">AI SmartScan</div>
                        <div className="status-subtitle">Solidity Vulnerability Scanner</div>
                    </div>
                </div>
                <div className={`status-pill status-${scanStatus.toLowerCase()}`}>
                    {scanStatus}
                </div>
            </div>

            {/* We'll turn this 'main-content' div into a flex container */}
            <div className="main-content">
                <ScanSection
                    onScanStart={handleScanStart}
                    onScanComplete={handleScanComplete}
                    status={scanStatus}
                />
                <SecurityPanel data={scanResult} status={scanStatus} />
            </div>
        </div>
    );
}

export default App;
