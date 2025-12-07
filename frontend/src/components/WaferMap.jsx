import React, { useState } from 'react';

const WaferMap = ({ defects = [], onDefectClick }) => {
  const [tooltip, setTooltip] = useState(null);
  const [selectedDefect, setSelectedDefect] = useState(null);
  
  const waferRadius = 240;
  const svgSize = 520;
  const center = svgSize / 2;
  
  // Normalize coordinates to fit inside wafer circle
  const normalizeCoord = (value, max = 150) => {
    return (value / max) * waferRadius;
  };
  
  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'HIGH': return '#ef4444';
      case 'MED': return '#f97316';
      case 'LOW': return '#22c55e';
      default: return '#6b7280';
    }
  };
  
  const getDefectSize = (severity) => {
    switch (severity) {
      case 'HIGH': return 6;
      case 'MED': return 5;
      case 'LOW': return 4;
      default: return 4;
    }
  };
  
  const handleMouseEnter = (defect, e) => {
    const rect = e.target.getBoundingClientRect();
    setTooltip({
      defect,
      x: rect.left + window.scrollX,
      y: rect.top + window.scrollY - 60
    });
  };
  
  const handleMouseLeave = () => {
    setTooltip(null);
  };
  
  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      <svg width={svgSize} height={svgSize} style={{ border: '1px solid #e5e7eb', borderRadius: '8px', background: '#f9fafb' }}>
        {/* Wafer circle */}
        <circle
          cx={center}
          cy={center}
          r={waferRadius}
          fill="#fff"
          stroke="#9ca3af"
          strokeWidth="2"
        />
        
        {/* Grid lines for reference */}
        <line x1={center} y1={center - waferRadius} x2={center} y2={center + waferRadius} stroke="#e5e7eb" strokeWidth="1" />
        <line x1={center - waferRadius} y1={center} x2={center + waferRadius} y2={center} stroke="#e5e7eb" strokeWidth="1" />
        
        {/* Defects */}
        {defects.map((defect, idx) => {
          const x = center + normalizeCoord(defect.x);
          const y = center + normalizeCoord(defect.y);
          
          return (
            <circle
              key={idx}
              cx={x}
              cy={y}
              r={getDefectSize(defect.severity)}
              fill={getSeverityColor(defect.severity)}
              opacity={selectedDefect === idx ? "1" : "0.8"}
              stroke={selectedDefect === idx ? "#000" : "none"}
              strokeWidth={selectedDefect === idx ? "2" : "0"}
              onMouseEnter={(e) => handleMouseEnter(defect, e)}
              onMouseLeave={handleMouseLeave}
              onClick={() => {
                setSelectedDefect(idx);
                if (onDefectClick) onDefectClick(defect);
              }}
              style={{ cursor: 'pointer', transition: 'all 0.2s' }}
            />
          );
        })}
      </svg>
      
      {/* Tooltip */}
      {tooltip && (
        <div style={{
          position: 'fixed',
          left: tooltip.x,
          top: tooltip.y,
          background: '#1f2937',
          color: 'white',
          padding: '8px 12px',
          borderRadius: '6px',
          fontSize: '12px',
          pointerEvents: 'none',
          zIndex: 1000,
          whiteSpace: 'nowrap'
        }}>
          <div><strong>{tooltip.defect.defectType}</strong></div>
          <div>Severity: {tooltip.defect.severity}</div>
          <div>Position: ({tooltip.defect.x.toFixed(1)}, {tooltip.defect.y.toFixed(1)})</div>
        </div>
      )}
    </div>
  );
};

export default WaferMap;
