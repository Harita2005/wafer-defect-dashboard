import React, { useEffect, useState } from 'react';
import { analyticsAPI } from '../services/api';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const DashboardPage = () => {
  const [summary, setSummary] = useState(null);
  const [defectTypes, setDefectTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    loadData();
  }, []);
  
  const loadData = async () => {
    try {
      setLoading(true);
      const [summaryRes, defectTypesRes] = await Promise.all([
        analyticsAPI.getSummary(),
        analyticsAPI.getDefectTypes()
      ]);
      setSummary(summaryRes.data);
      setDefectTypes(defectTypesRes.data);
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const statusColors = ['#3b82f6', '#f59e0b', '#10b981', '#6b7280'];
  const statusData = summary?.wafersByStatus ? 
    Object.entries(summary.wafersByStatus).map(([name, value]) => ({ name, value })) : [];
  
  if (loading) {
    return (
      <div style={{ padding: '24px', textAlign: 'center', fontSize: '18px', color: '#6b7280' }}>
        <div style={{ marginTop: '100px' }}>⏳ Loading analytics...</div>
      </div>
    );
  }
  
  return (
    <div style={{ padding: '24px', maxWidth: '1400px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 'bold' }}>
          📊 Wafer Defect Analytics Dashboard
        </h1>
        <button 
          onClick={loadData}
          style={{ padding: '8px 16px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '14px' }}
        >
          🔄 Refresh
        </button>
      </div>
      
      {/* Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '32px' }}>
        <div style={{ background: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <div style={{ fontSize: '14px', color: '#6b7280', marginBottom: '8px' }}>Total Wafers</div>
          <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#1f2937' }}>{summary?.totalWafers || 0}</div>
        </div>
        
        <div style={{ background: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <div style={{ fontSize: '14px', color: '#6b7280', marginBottom: '8px' }}>Pending Review</div>
          <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#f59e0b' }}>{summary?.pendingWafers || 0}</div>
        </div>
        
        <div style={{ background: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <div style={{ fontSize: '14px', color: '#6b7280', marginBottom: '8px' }}>Avg Review Time</div>
          <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#10b981' }}>{summary?.avgReviewTime || 0} min</div>
        </div>
        
        <div style={{ background: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <div style={{ fontSize: '14px', color: '#6b7280', marginBottom: '8px' }}>Efficiency Gain</div>
          <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#8b5cf6' }}>{summary?.efficiency?.manualReviewReduction || '0%'}</div>
          <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '4px' }}>
            Mapping Accuracy: {summary?.efficiency?.mappingAccuracy || '0%'}
          </div>
        </div>
      </div>
      
      {/* Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '24px' }}>
        {/* Wafers by Status */}
        <div style={{ background: 'white', padding: '24px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <h2 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px' }}>Wafers by Status</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                {statusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={statusColors[index % statusColors.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
        
        {/* Defect Type Distribution */}
        <div style={{ background: 'white', padding: '24px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <h2 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px' }}>Defect Type Distribution</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={defectTypes}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="type" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="count" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
