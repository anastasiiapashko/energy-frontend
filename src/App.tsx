import React, { useState, useEffect } from 'react';
import axios from 'axios';
import EnergyCharts from './EnergyCharts';
import './App.css';

// Defines structure for energy mix data from backend
interface EnergyMix {
  date: string;
  averageMix: {
    [key: string]: number;
  };
  cleanEnergyPercentage: number;
}

// Defines structure for optimal charging window response
interface OptimalWindow {
  startTime: string;
  endTime: string;
  cleanEnergyPercentage: number;
  requestedHours: number;
}

function App() {
  // State for energy data from backend
  const [energyData, setEnergyData] = useState<EnergyMix[]>([]);
  const [loading, setLoading] = useState(true);
  const [chargingHours, setChargingHours] = useState<number>(0); // Start with 0 (no selection)
  const [optimalWindow, setOptimalWindow] = useState<OptimalWindow | null>(null);
  const [windowLoading, setWindowLoading] = useState(false);
  const [error, setError] = useState<string>('');

  // Load energy data when component mounts
  useEffect(() => {
    fetchEnergyData();
  }, []);

  // Fetches energy mix data from backend API
  const fetchEnergyData = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await axios.get<EnergyMix[]>('https://energy-mix-backend.onrender.com/api/energy/mix');
      setEnergyData(response.data);
    } catch (error) {
      console.error('Error:', error);
      setError('Failed to load energy data. Please check if backend is running.');
    } finally {
      setLoading(false);
    }
  };

  // Finds optimal charging time based on user selection
  const findOptimalCharging = async () => {
    if (chargingHours < 1 || chargingHours > 6) {
      setError('Please select hours between 1 and 6');
      return;
    }

    try {
      setWindowLoading(true);
      setError('');
      const response = await axios.get<OptimalWindow>(
        `https://energy-mix-backend.onrender.com/api/energy/optimal-charging?hours=${chargingHours}`
      );
      setOptimalWindow(response.data);
    } catch (error: any) {
      console.error('Error finding optimal window:', error);
      if (error.response?.status === 400) {
        setError(error.response.data.message || 'Invalid input');
      } else {
        setError('Failed to find optimal charging time. Please try again.');
      }
    } finally {
      setWindowLoading(false);
    }
  };

  // Formats date string to readable format
  const formatDateTime = (dateTimeString: string) => {
    try {
      const date = new Date(dateTimeString);
      return date.toLocaleString('en-US', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return dateTimeString;
    }
  };

  // Returns color based on clean energy percentage
  const getCleanEnergyColor = (percentage: number) => {
    if (percentage >= 70) return '#27AE60'; // Green - good
    if (percentage >= 50) return '#F39C12'; // Orange - medium
    return '#E74C3C'; // Red - poor
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>UK Energy Mix</h1>
        
        {/* Error Display - shows API errors or validation issues */}
        {error && (
          <div style={{
            backgroundColor: 'rgba(231, 76, 60, 0.1)',
            border: '2px solid #E74C3C',
            color: '#E74C3C',
            padding: '16px',
            borderRadius: '12px',
            marginBottom: '24px',
            maxWidth: '600px',
            width: '100%'
          }}>
            <strong>Error:</strong> {error}
          </div>
        )}

        {/* Charging Time Form - user selects charging duration */}
        <div style={{
          background: 'rgba(255, 255, 255, 0.1)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          borderRadius: '16px',
          padding: '32px',
          marginBottom: '40px',
          maxWidth: '500px',
          width: '100%',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)'
        }}>
          <h2 style={{ 
            margin: '0 0 24px 0', 
            color: 'white',
            fontSize: '1.5rem',
            textAlign: 'center'
          }}>
            Find Optimal Charging Time
          </h2>
          
          <div style={{ marginBottom: '24px' }}>
            <label style={{
              display: 'block',
              marginBottom: '12px',
              color: 'white',
              fontSize: '1rem',
              fontWeight: '500'
            }}>
              Charging Duration:
            </label>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
              <select 
                value={chargingHours}
                onChange={(e) => setChargingHours(Number(e.target.value))}
                className="charging-select"
              >
                <option value={0}>Select hours...</option>
                {[1, 2, 3, 4, 5, 6].map(hour => (
                  <option key={hour} value={hour}>
                    {hour} hour{hour !== 1 ? 's' : ''}
                  </option>
                ))}
              </select>
              <button 
                onClick={findOptimalCharging}
                disabled={windowLoading || chargingHours === 0}
                style={{
                  padding: '12px 24px',
                  border: 'none',
                  borderRadius: '8px',
                  background: chargingHours === 0 
                    ? 'rgba(255, 255, 255, 0.3)' 
                    : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: 'white',
                  fontSize: '1rem',
                  fontWeight: '600',
                  cursor: chargingHours === 0 || windowLoading ? 'not-allowed' : 'pointer',
                  opacity: chargingHours === 0 || windowLoading ? 0.7 : 1,
                  transition: 'all 0.3s ease',
                  whiteSpace: 'nowrap'
                }}
                onMouseOver={(e) => chargingHours !== 0 && !windowLoading && (e.currentTarget.style.transform = 'translateY(-2px)')}
                onMouseOut={(e) => chargingHours !== 0 && !windowLoading && (e.currentTarget.style.transform = 'translateY(0)')}
              >
                {windowLoading ? '🔍 Searching...' : 'Find Optimal Time'}
              </button>
            </div>
            {chargingHours === 0 && (
              <div style={{
                color: '#F39C12',
                fontSize: '0.9rem',
                marginTop: '8px',
                textAlign: 'center'
              }}>
                Please select charging duration
              </div>
            )}
          </div>

          {/* Optimal Window Results - shows best charging time */}
          {optimalWindow && (
            <div style={{
              background: 'rgba(255, 255, 255, 0.95)',
              borderRadius: '12px',
              padding: '24px',
              border: `3px solid ${getCleanEnergyColor(optimalWindow.cleanEnergyPercentage)}`,
              animation: 'fadeIn 0.5s ease'
            }}>
              <h3 style={{ 
                margin: '0 0 20px 0',
                color: '#2C3E50',
                fontSize: '1.3rem',
                textAlign: 'center'
              }}>
                Best Charging Time
              </h3>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: '#2C3E50', fontWeight: '500' }}>Start:</span>
                  <span style={{ color: '#2C3E50', fontWeight: '600' }}>
                    {formatDateTime(optimalWindow.startTime)}
                  </span>
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: '#2C3E50', fontWeight: '500' }}>End:</span>
                  <span style={{ color: '#2C3E50', fontWeight: '600' }}>
                    {formatDateTime(optimalWindow.endTime)}
                  </span>
                </div>
                
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  padding: '16px',
                  borderRadius: '8px',
                  background: `${getCleanEnergyColor(optimalWindow.cleanEnergyPercentage)}15`
                }}>
                  <span style={{ color: '#2C3E50', fontWeight: '500' }}>Clean Energy:</span>
                  <span style={{ 
                    color: getCleanEnergyColor(optimalWindow.cleanEnergyPercentage), 
                    fontWeight: '700',
                    fontSize: '1.2rem'
                  }}>
                    {optimalWindow.cleanEnergyPercentage}%
                  </span>
                </div>
                
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  paddingTop: '16px',
                  borderTop: '2px solid #f8f9fa'
                }}>
                  <span style={{ color: '#2C3E50', fontWeight: '500' }}>Duration:</span>
                  <span style={{ color: '#2C3E50', fontWeight: '600' }}>
                    {optimalWindow.requestedHours} hour{optimalWindow.requestedHours !== 1 ? 's' : ''}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Energy Charts - displays pie charts for 3 days */}
        {loading ? (
          <div className="loading">
            <p>Loading energy data...</p>
          </div>
        ) : energyData.length > 0 ? (
          <EnergyCharts energyData={energyData} />
        ) : (
          <div className="no-data">
            <p>No energy data available</p>
            <button className="retry-button" onClick={fetchEnergyData}>
              Try Again
            </button>
          </div>
        )}
      </header>
    </div>
  );
}

export default App;