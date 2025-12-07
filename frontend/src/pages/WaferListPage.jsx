import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { waferAPI } from '../services/api';

const WaferListPage = () => {
  const [wafers, setWafers] = useState([]);
  const [filters, setFilters] = useState({ status: '', lotId: '', search: '' });
  const [sortConfig, setSortConfig] = useState({ key: 'createdAt', direction: 'desc' });
  const navigate = useNavigate();
  
  useEffect(() => {
    loadWafers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters, sortConfig]);
  
  const handleSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };
  
  const loadWafers = async () => {
    try {
      const params = {};
      if (filters.status) params.status = filters.status;
      if (filters.lotId) params.lotId = filters.lotId;
      
      const response = await waferAPI.getAll(params);
      let data = response.data;
      
      // Client-side search
      if (filters.search) {
        data = data.filter(w => 
          w.waferId.toLowerCase().includes(filters.search.toLowerCase()) ||
          w.lotId.toLowerCase().includes(filters.search.toLowerCase()) ||
          w.device.toLowerCase().includes(filters.search.toLowerCase())
        );
      }
      
      // Client-side sorting
      data.sort((a, b) => {
        let aVal = a[sortConfig.key];
        let bVal = b[sortConfig.key];
        if (sortConfig.key === 'createdAt') {
          aVal = new Date(aVal);
          bVal = new Date(bVal);
        }
        if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
      
      setWafers(data);
    } catch (error) {
      console.error('Error loading wafers:', error);
    }
  };
  
  const getStatusColor = (status) => {
    switch (status) {
      case 'OPEN': return '#3b82f6';
      case 'IN_REVIEW': return '#f59e0b';
      case 'VERIFIED': return '#10b981';
      case 'CLOSED': return '#6b7280';
      default: return '#6b7280';
    }
  };
  
  return (
    <div style={{ padding: '24px', maxWidth: '1400px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 'bold' }}>Wafer List</h1>
        <button 
          onClick={() => navigate('/upload')}
          style={{ 
            padding: '10px 20px', 
            background: '#3b82f6', 
            color: 'white', 
            border: 'none', 
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: '500'
          }}
        >
          Upload Wafers
        </button>
      </div>
      
      {/* Filters */}
      <div style={{ background: 'white', padding: '20px', borderRadius: '8px', marginBottom: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
          <div>
            <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', color: '#374151' }}>🔍 Search</label>
            <input 
              type="text"
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              placeholder="Search wafer, lot, device..."
              style={{ padding: '8px 12px', border: '1px solid #d1d5db', borderRadius: '6px', minWidth: '250px' }}
            />
          </div>
          
          <div>
            <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', color: '#374151' }}>Status</label>
            <select 
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              style={{ padding: '8px 12px', border: '1px solid #d1d5db', borderRadius: '6px', minWidth: '150px' }}
            >
              <option value="">All</option>
              <option value="OPEN">OPEN</option>
              <option value="IN_REVIEW">IN_REVIEW</option>
              <option value="VERIFIED">VERIFIED</option>
              <option value="CLOSED">CLOSED</option>
            </select>
          </div>
          
          <div>
            <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px', color: '#374151' }}>Lot ID</label>
            <input 
              type="text"
              value={filters.lotId}
              onChange={(e) => setFilters({ ...filters, lotId: e.target.value })}
              placeholder="Filter by lot..."
              style={{ padding: '8px 12px', border: '1px solid #d1d5db', borderRadius: '6px', minWidth: '200px' }}
            />
          </div>
          
          <button 
            onClick={() => setFilters({ status: '', lotId: '', search: '' })}
            style={{ 
              padding: '8px 16px', 
              background: '#6b7280', 
              color: 'white', 
              border: 'none', 
              borderRadius: '6px',
              cursor: 'pointer',
              marginTop: '20px'
            }}
          >
            Clear
          </button>
        </div>
      </div>
      
      {/* Table */}
      <div style={{ background: 'white', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead style={{ background: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
            <tr>
              <th onClick={() => handleSort('waferId')} style={{ padding: '12px 16px', textAlign: 'left', fontSize: '14px', fontWeight: '600', color: '#374151', cursor: 'pointer', userSelect: 'none' }}>Wafer ID {sortConfig.key === 'waferId' && (sortConfig.direction === 'asc' ? '↑' : '↓')}</th>
              <th onClick={() => handleSort('lotId')} style={{ padding: '12px 16px', textAlign: 'left', fontSize: '14px', fontWeight: '600', color: '#374151', cursor: 'pointer', userSelect: 'none' }}>Lot ID {sortConfig.key === 'lotId' && (sortConfig.direction === 'asc' ? '↑' : '↓')}</th>
              <th onClick={() => handleSort('device')} style={{ padding: '12px 16px', textAlign: 'left', fontSize: '14px', fontWeight: '600', color: '#374151', cursor: 'pointer', userSelect: 'none' }}>Device {sortConfig.key === 'device' && (sortConfig.direction === 'asc' ? '↑' : '↓')}</th>
              <th onClick={() => handleSort('status')} style={{ padding: '12px 16px', textAlign: 'left', fontSize: '14px', fontWeight: '600', color: '#374151', cursor: 'pointer', userSelect: 'none' }}>Status {sortConfig.key === 'status' && (sortConfig.direction === 'asc' ? '↑' : '↓')}</th>
              <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '14px', fontWeight: '600', color: '#374151' }}>Assigned To</th>
              <th onClick={() => handleSort('createdAt')} style={{ padding: '12px 16px', textAlign: 'left', fontSize: '14px', fontWeight: '600', color: '#374151', cursor: 'pointer', userSelect: 'none' }}>Created {sortConfig.key === 'createdAt' && (sortConfig.direction === 'asc' ? '↑' : '↓')}</th>
            </tr>
          </thead>
          <tbody>
            {wafers.map((wafer) => (
              <tr 
                key={wafer.waferId} 
                onClick={() => navigate(`/wafer/${wafer.waferId}`)}
                style={{ borderBottom: '1px solid #e5e7eb', cursor: 'pointer' }}
                onMouseEnter={(e) => e.currentTarget.style.background = '#f9fafb'}
                onMouseLeave={(e) => e.currentTarget.style.background = 'white'}
              >
                <td style={{ padding: '12px 16px', fontSize: '14px' }}>{wafer.waferId}</td>
                <td style={{ padding: '12px 16px', fontSize: '14px' }}>{wafer.lotId}</td>
                <td style={{ padding: '12px 16px', fontSize: '14px' }}>{wafer.device}</td>
                <td style={{ padding: '12px 16px' }}>
                  <span style={{ 
                    padding: '4px 12px', 
                    borderRadius: '12px', 
                    fontSize: '12px', 
                    fontWeight: '500',
                    background: `${getStatusColor(wafer.status)}20`,
                    color: getStatusColor(wafer.status)
                  }}>
                    {wafer.status}
                  </span>
                </td>
                <td style={{ padding: '12px 16px', fontSize: '14px' }}>{wafer.assignedTo || '-'}</td>
                <td style={{ padding: '12px 16px', fontSize: '14px' }}>
                  {new Date(wafer.createdAt).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {wafers.length === 0 && (
          <div style={{ padding: '40px', textAlign: 'center', color: '#6b7280' }}>
            No wafers found
          </div>
        )}
      </div>
    </div>
  );
};

export default WaferListPage;
