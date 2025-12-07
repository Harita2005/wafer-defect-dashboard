import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { waferAPI } from '../services/api';

const UploadPage = () => {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const navigate = useNavigate();
  
  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      const ext = selectedFile.name.split('.').pop().toLowerCase();
      if (ext === 'json' || ext === 'csv') {
        setFile(selectedFile);
        setMessage('');
      } else {
        setMessage('Please select a JSON or CSV file');
      }
    }
  };
  
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };
  
  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      const ext = droppedFile.name.split('.').pop().toLowerCase();
      if (ext === 'json' || ext === 'csv') {
        setFile(droppedFile);
        setMessage('');
      } else {
        setMessage('Please drop a JSON or CSV file');
      }
    }
  };
  
  const handleUpload = async () => {
    if (!file) {
      setMessage('Please select a file');
      return;
    }
    
    setUploading(true);
    setMessage('');
    
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      await waferAPI.upload(formData);
      setMessage('Upload successful!');
      setTimeout(() => navigate('/wafers'), 1500);
    } catch (error) {
      setMessage('Upload failed: ' + error.message);
    } finally {
      setUploading(false);
    }
  };
  
  return (
    <div style={{ padding: '24px', maxWidth: '800px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '28px', fontWeight: 'bold', marginBottom: '24px' }}>
        Upload Wafer Data
      </h1>
      
      <div style={{ background: 'white', padding: '32px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
        <div 
          style={{ 
            marginBottom: '24px',
            border: dragActive ? '3px dashed #3b82f6' : '2px dashed #d1d5db',
            borderRadius: '8px',
            padding: '40px',
            textAlign: 'center',
            background: dragActive ? '#eff6ff' : '#f9fafb',
            transition: 'all 0.2s'
          }}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>📁</div>
          <label style={{ display: 'block', fontSize: '16px', marginBottom: '12px', fontWeight: '500', color: '#374151' }}>
            Drag & Drop or Click to Upload
          </label>
          <input 
            type="file"
            accept=".json,.csv"
            onChange={handleFileChange}
            style={{ display: 'none' }}
            id="fileInput"
          />
          <label 
            htmlFor="fileInput"
            style={{ 
              display: 'inline-block',
              padding: '10px 20px',
              background: '#3b82f6',
              color: 'white',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '500'
            }}
          >
            Choose File
          </label>
          <div style={{ marginTop: '8px', fontSize: '12px', color: '#6b7280' }}>JSON or CSV files only</div>
        </div>
        
        {file && (
          <div style={{ marginBottom: '24px', padding: '12px', background: '#f3f4f6', borderRadius: '6px' }}>
            <strong>Selected file:</strong> {file.name}
          </div>
        )}
        
        <button
          onClick={handleUpload}
          disabled={uploading || !file}
          style={{
            padding: '12px 24px',
            background: uploading || !file ? '#d1d5db' : '#3b82f6',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: uploading || !file ? 'not-allowed' : 'pointer',
            fontWeight: '500',
            fontSize: '16px',
            width: '100%'
          }}
        >
          {uploading ? 'Uploading...' : 'Upload'}
        </button>
        
        {message && (
          <div style={{ 
            marginTop: '16px', 
            padding: '12px', 
            background: message.includes('failed') ? '#fee2e2' : '#d1fae5',
            color: message.includes('failed') ? '#ef4444' : '#22c55e',
            borderRadius: '6px',
            textAlign: 'center'
          }}>
            {message}
          </div>
        )}
      </div>
      
      <div style={{ marginTop: '32px', background: 'white', padding: '24px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
        <h2 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px' }}>Expected JSON Format</h2>
        <pre style={{ background: '#f9fafb', padding: '16px', borderRadius: '6px', overflow: 'auto', fontSize: '12px' }}>
{`[
  {
    "waferId": "W001",
    "lotId": "LOT123",
    "device": "DRAM",
    "stage": "Final",
    "defects": [
      {
        "x": 45.2,
        "y": -30.5,
        "defectType": "Scratch",
        "severity": "HIGH"
      }
    ]
  }
]`}
        </pre>
      </div>
    </div>
  );
};

export default UploadPage;
