import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { waferAPI } from '../services/api';
import WaferMap from '../components/WaferMap';

const WaferDetailPage = () => {
  const { waferId } = useParams();
  const [wafer, setWafer] = useState(null);
  const [defects, setDefects] = useState([]);
  const [filters, setFilters] = useState({ severity: '', defectType: '' });
  const [filteredDefects, setFilteredDefects] = useState([]);
  const [selectedDefect, setSelectedDefect] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState('');
  const [comment, setComment] = useState('');
  const [author, setAuthor] = useState('Engineer');
  
  useEffect(() => {
    loadWaferData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [waferId]);
  
  useEffect(() => {
    applyFilters();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defects, filters]);
  
  const loadWaferData = async () => {
    try {
      setLoading(true);
      const [waferRes, defectsRes] = await Promise.all([
        waferAPI.getOne(waferId),
        waferAPI.getDefects(waferId)
      ]);
      setWafer(waferRes.data);
      setDefects(defectsRes.data);
      setNotes(waferRes.data.notes || '');
    } catch (error) {
      console.error('Error loading wafer:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const applyFilters = () => {
    let filtered = [...defects];
    if (filters.severity) filtered = filtered.filter(d => d.severity === filters.severity);
    if (filters.defectType) filtered = filtered.filter(d => d.defectType === filters.defectType);
    setFilteredDefects(filtered);
  };
  
  const updateStatus = async (newStatus) => {
    try {
      await waferAPI.updateStatus(waferId, { status: newStatus });
      loadWaferData();
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };
  
  const assignEngineer = async (engineer) => {
    try {
      await waferAPI.updateStatus(waferId, { assignedTo: engineer });
      loadWaferData();
    } catch (error) {
      console.error('Error assigning engineer:', error);
    }
  };
  
  const saveNotes = async () => {
    try {
      await waferAPI.updateStatus(waferId, { notes });
      alert('Notes saved!');
    } catch (error) {
      console.error('Error saving notes:', error);
    }
  };
  
  const addComment = async () => {
    if (!comment.trim()) return;
    try {
      await waferAPI.addComment(waferId, { text: comment, author });
      setComment('');
      loadWaferData();
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };
  
  const exportWafer = async () => {
    try {
      const response = await waferAPI.exportData(waferId);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${waferId}_export.json`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('Error exporting:', error);
    }
  };
  
  const defectTypes = [...new Set(defects.map(d => d.defectType))];
  const severityCounts = {
    HIGH: defects.filter(d => d.severity === 'HIGH').length,
    MED: defects.filter(d => d.severity === 'MED').length,
    LOW: defects.filter(d => d.severity === 'LOW').length
  };
  
  if (loading) return (
    <div style={{ padding: '24px', textAlign: 'center', fontSize: '18px', color: '#6b7280' }}>
      <div style={{ marginTop: '100px' }}>⏳ Loading wafer data...</div>
    </div>
  );
  
  if (!wafer) return <div style={{ padding: '24px' }}>Wafer not found</div>;
  
  return (
    <div style={{ padding: '24px', maxWidth: '1400px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '28px', fontWeight: 'bold', marginBottom: '24px' }}>
        Wafer Detail: {wafer.waferId}
      </h1>
      
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '24px', marginBottom: '24px' }}>
        {/* Wafer Info */}
        <div style={{ background: 'white', padding: '24px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <h2 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px' }}>Wafer Information</h2>
          <div style={{ display: 'grid', gap: '12px' }}>
            <div><strong>Lot ID:</strong> {wafer.lotId}</div>
            <div><strong>Device:</strong> {wafer.device}</div>
            <div><strong>Stage:</strong> {wafer.stage}</div>
            <div><strong>Status:</strong> <span style={{ color: '#3b82f6', fontWeight: '600' }}>{wafer.status}</span></div>
            <div><strong>Assigned To:</strong> {wafer.assignedTo || 'Unassigned'}</div>
            <div><strong>Total Defects:</strong> {defects.length}</div>
            <div><strong>HIGH:</strong> <span style={{ color: '#ef4444' }}>{severityCounts.HIGH}</span> | 
                 <strong> MED:</strong> <span style={{ color: '#f97316' }}>{severityCounts.MED}</span> | 
                 <strong> LOW:</strong> <span style={{ color: '#22c55e' }}>{severityCounts.LOW}</span>
            </div>
          </div>
        </div>
        
        {/* Actions */}
        <div style={{ background: 'white', padding: '24px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <h2 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px' }}>Actions</h2>
          
          <button
            onClick={exportWafer}
            style={{
              padding: '10px 16px',
              background: '#10b981',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '500',
              width: '100%',
              marginBottom: '16px'
            }}
          >
            📥 Export Data
          </button>
          
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '14px', marginBottom: '8px', fontWeight: '500' }}>Change Status</label>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {['OPEN', 'IN_REVIEW', 'VERIFIED', 'CLOSED'].map(status => (
                <button
                  key={status}
                  onClick={() => updateStatus(status)}
                  disabled={wafer.status === status}
                  style={{
                    padding: '8px 16px',
                    background: wafer.status === status ? '#e5e7eb' : '#3b82f6',
                    color: wafer.status === status ? '#6b7280' : 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: wafer.status === status ? 'not-allowed' : 'pointer',
                    fontSize: '12px',
                    fontWeight: '500'
                  }}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>
          
          <div>
            <label style={{ display: 'block', fontSize: '14px', marginBottom: '8px', fontWeight: '500' }}>Assign Engineer</label>
            <select 
              value={wafer.assignedTo || ''}
              onChange={(e) => assignEngineer(e.target.value)}
              style={{ padding: '8px 12px', border: '1px solid #d1d5db', borderRadius: '6px', width: '100%' }}
            >
              <option value="">Unassigned</option>
              <option value="senior_engineer">Senior Engineer</option>
              <option value="junior_engineer">Junior Engineer</option>
              <option value="lead_engineer">Lead Engineer</option>
            </select>
          </div>
        </div>
        
        {/* Notes & Comments */}
        <div style={{ background: 'white', padding: '24px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <h2 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px' }}>Notes</h2>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Add review notes..."
            style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '6px', minHeight: '80px', fontSize: '14px', marginBottom: '8px' }}
          />
          <button
            onClick={saveNotes}
            style={{ padding: '6px 12px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '14px', width: '100%' }}
          >
            Save Notes
          </button>
          
          <h3 style={{ fontSize: '16px', fontWeight: '600', marginTop: '20px', marginBottom: '12px' }}>Comments ({wafer.comments?.length || 0})</h3>
          <div style={{ maxHeight: '150px', overflowY: 'auto', marginBottom: '12px' }}>
            {wafer.comments?.map((c, idx) => (
              <div key={idx} style={{ background: '#f9fafb', padding: '8px', borderRadius: '4px', marginBottom: '8px', fontSize: '13px' }}>
                <div style={{ fontWeight: '600', color: '#374151' }}>{c.author}</div>
                <div style={{ color: '#6b7280' }}>{c.text}</div>
                <div style={{ fontSize: '11px', color: '#9ca3af', marginTop: '4px' }}>{new Date(c.timestamp).toLocaleString()}</div>
              </div>
            ))}
          </div>
          <input
            type="text"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="Your name"
            style={{ width: '100%', padding: '6px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '13px', marginBottom: '8px' }}
          />
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Add a comment..."
            style={{ width: '100%', padding: '6px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '13px', marginBottom: '8px', minHeight: '50px' }}
          />
          <button
            onClick={addComment}
            style={{ padding: '6px 12px', background: '#6b7280', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', width: '100%' }}
          >
            Add Comment
          </button>
        </div>
      </div>
      
      {/* Wafer Map */}
      <div style={{ background: 'white', padding: '24px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', marginBottom: '24px' }}>
        <h2 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px' }}>Wafer Map</h2>
        
        {/* Filters */}
        <div style={{ display: 'flex', gap: '16px', marginBottom: '20px', flexWrap: 'wrap' }}>
          <div>
            <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px' }}>Severity</label>
            <select 
              value={filters.severity}
              onChange={(e) => setFilters({ ...filters, severity: e.target.value })}
              style={{ padding: '6px 10px', border: '1px solid #d1d5db', borderRadius: '6px' }}
            >
              <option value="">All</option>
              <option value="HIGH">HIGH</option>
              <option value="MED">MED</option>
              <option value="LOW">LOW</option>
            </select>
          </div>
          
          <div>
            <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px' }}>Defect Type</label>
            <select 
              value={filters.defectType}
              onChange={(e) => setFilters({ ...filters, defectType: e.target.value })}
              style={{ padding: '6px 10px', border: '1px solid #d1d5db', borderRadius: '6px' }}
            >
              <option value="">All</option>
              {defectTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>
          
          <button 
            onClick={() => setFilters({ severity: '', defectType: '' })}
            style={{ 
              padding: '6px 16px', 
              background: '#6b7280', 
              color: 'white', 
              border: 'none', 
              borderRadius: '6px',
              cursor: 'pointer',
              marginTop: '18px',
              fontSize: '14px'
            }}
          >
            Clear
          </button>
          
          <div style={{ marginLeft: 'auto', marginTop: '18px', fontSize: '14px', color: '#6b7280' }}>
            Showing {filteredDefects.length} of {defects.length} defects
          </div>
        </div>
        
        <div style={{ display: 'flex', gap: '24px', alignItems: 'flex-start' }}>
          <WaferMap defects={filteredDefects} onDefectClick={setSelectedDefect} />
          
          {selectedDefect && (
            <div style={{ background: '#f9fafb', padding: '20px', borderRadius: '8px', minWidth: '250px', border: '2px solid #3b82f6' }}>
              <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px', color: '#1f2937' }}>Selected Defect</h3>
              <div style={{ display: 'grid', gap: '8px', fontSize: '14px' }}>
                <div><strong>Type:</strong> {selectedDefect.defectType}</div>
                <div><strong>Severity:</strong> <span style={{ 
                  padding: '2px 8px', 
                  borderRadius: '10px', 
                  fontSize: '12px',
                  background: selectedDefect.severity === 'HIGH' ? '#fee2e2' : selectedDefect.severity === 'MED' ? '#fed7aa' : '#d1fae5',
                  color: selectedDefect.severity === 'HIGH' ? '#ef4444' : selectedDefect.severity === 'MED' ? '#f97316' : '#22c55e'
                }}>{selectedDefect.severity}</span></div>
                <div><strong>Position:</strong> ({selectedDefect.x.toFixed(2)}, {selectedDefect.y.toFixed(2)})</div>
                <div><strong>Classified:</strong> {selectedDefect.classified ? '✓ Yes' : '✗ No'}</div>
              </div>
              <button
                onClick={() => setSelectedDefect(null)}
                style={{ marginTop: '12px', padding: '6px 12px', background: '#6b7280', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', width: '100%' }}
              >
                Close
              </button>
            </div>
          )}
        </div>
      </div>
      
      {/* Defect List */}
      <div style={{ background: 'white', padding: '24px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
        <h2 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px' }}>Defect List</h2>
        <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead style={{ background: '#f9fafb', position: 'sticky', top: 0 }}>
              <tr>
                <th style={{ padding: '10px', textAlign: 'left', fontSize: '14px', fontWeight: '600' }}>Type</th>
                <th style={{ padding: '10px', textAlign: 'left', fontSize: '14px', fontWeight: '600' }}>Severity</th>
                <th style={{ padding: '10px', textAlign: 'left', fontSize: '14px', fontWeight: '600' }}>X</th>
                <th style={{ padding: '10px', textAlign: 'left', fontSize: '14px', fontWeight: '600' }}>Y</th>
                <th style={{ padding: '10px', textAlign: 'left', fontSize: '14px', fontWeight: '600' }}>Classified</th>
              </tr>
            </thead>
            <tbody>
              {filteredDefects.map((defect, idx) => (
                <tr key={idx} style={{ borderBottom: '1px solid #e5e7eb' }}>
                  <td style={{ padding: '10px', fontSize: '14px' }}>{defect.defectType}</td>
                  <td style={{ padding: '10px' }}>
                    <span style={{
                      padding: '2px 8px',
                      borderRadius: '10px',
                      fontSize: '12px',
                      fontWeight: '500',
                      background: defect.severity === 'HIGH' ? '#fee2e2' : defect.severity === 'MED' ? '#fed7aa' : '#d1fae5',
                      color: defect.severity === 'HIGH' ? '#ef4444' : defect.severity === 'MED' ? '#f97316' : '#22c55e'
                    }}>
                      {defect.severity}
                    </span>
                  </td>
                  <td style={{ padding: '10px', fontSize: '14px' }}>{defect.x.toFixed(2)}</td>
                  <td style={{ padding: '10px', fontSize: '14px' }}>{defect.y.toFixed(2)}</td>
                  <td style={{ padding: '10px', fontSize: '14px' }}>{defect.classified ? '✓' : '✗'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default WaferDetailPage;
