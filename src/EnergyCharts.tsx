import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import './EnergyCharts.css';

interface EnergyMix {
  date: string;
  averageMix: {
    [key: string]: number;
  };
  cleanEnergyPercentage: number;
}

interface Props {
  energyData: EnergyMix[];
}

// Colors for pie chart segments
const COLORS = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', 
  '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9'
];

// Maps API fuel names to human-readable labels
const ENERGY_LABELS: { [key: string]: string } = {
  gas: 'Natural Gas',
  nuclear: 'Nuclear',
  wind: 'Wind',
  solar: 'Solar',
  hydro: 'Hydro',
  biomass: 'Biomass',
  coal: 'Coal',
  imports: 'Imports',
  other: 'Other'
};

const EnergyCharts: React.FC<Props> = ({ energyData }) => {
  // Converts energy mix data to format needed for pie chart
  const prepareChartData = (mixData: { [key: string]: number }) => {
    return Object.entries(mixData)
      .map(([name, value]) => ({
        name: ENERGY_LABELS[name] || name,
        value: Math.round(value * 10) / 10,
        originalName: name
      }))
      .filter(item => item.value > 0)
      .sort((a, b) => b.value - a.value);
  };

  // Returns color based on clean energy percentage
  const getCleanEnergyColor = (percentage: number) => {
    if (percentage >= 70) return '#27AE60';
    if (percentage >= 50) return '#F39C12';
    return '#E74C3C';
  };

  return (
    <div className="energy-charts-container">
      {energyData.map((day, index) => {
        const chartData = prepareChartData(day.averageMix);
        const cleanEnergyColor = getCleanEnergyColor(day.cleanEnergyPercentage);
        
        return (
          <div key={index} className="energy-chart-card">
            {/* Header with date */}
            <div className="chart-header">
              <h3 className="chart-title">
                {new Date(day.date).toLocaleDateString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </h3>
            </div>

            {/* Clean energy indicator - shows total clean energy percentage */}
            <div className="clean-energy-section">
              <div 
                className="clean-energy-indicator"
                style={{
                  backgroundColor: `${cleanEnergyColor}15`,
                  border: `2px solid ${cleanEnergyColor}`
                }}
              >
                <div className="clean-energy-content">
                  <div className="clean-energy-badge">
                    <span 
                      className="clean-energy-dot"
                      style={{ backgroundColor: cleanEnergyColor }}
                    ></span>
                    <span className="clean-energy-text">Clean Energy</span>
                  </div>
                  <div className="clean-energy-percentage" style={{ color: cleanEnergyColor }}>
                    {day.cleanEnergyPercentage}%
                  </div>
                </div>
              </div>
            </div>

            {/* Main chart area with pie chart and energy sources list */}
            <div className="chart-main-area">
              <div className="chart-wrapper">
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={false}
                      outerRadius={80}
                      innerRadius={40}
                      dataKey="value"
                      paddingAngle={2}
                    >
                      {chartData.map((entry, index) => (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={COLORS[index % COLORS.length]}
                          stroke="#FFFFFF"
                          strokeWidth={2}
                        />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value: number) => [`${value}%`, 'Share']}
                      labelFormatter={(label) => label}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Energy sources list with percentages and colors */}
              <div className="sources-list">
                {chartData.map((item, idx) => (
                  <div key={idx} className="source-item">
                    <div className="source-info">
                      <div 
                        className="source-color"
                        style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                      ></div>
                      <span className="source-name">{item.name}</span>
                    </div>
                    <span className="source-value">{item.value}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default EnergyCharts;