# Quick Start Guide

## Step-by-Step Setup (5 minutes)

### 1. Install MongoDB
If you don't have MongoDB installed:
- Download from https://www.mongodb.com/try/download/community
- Or use MongoDB Atlas (cloud): https://www.mongodb.com/cloud/atlas

### 2. Start MongoDB
```bash
# If installed locally, start MongoDB service
mongod
```

### 3. Setup Backend
```bash
cd backend
npm install
npm start
```

You should see:
```
Server running on port 5000
MongoDB connected successfully
```

### 4. Setup Frontend (in a new terminal)
```bash
cd frontend
npm install
npm start
```

Browser will open at `http://localhost:3000`

### 5. Upload Sample Data
1. Click "Upload" in the navigation
2. Select `sample-data.json` from the root folder
3. Click "Upload"
4. Navigate to "Wafers" to see imported data

### 6. Explore Features
- **Dashboard**: View analytics and charts
- **Wafers**: Browse and filter wafer list
- **Wafer Detail**: Click any wafer to see defect map and details
- **Status Workflow**: Change status from OPEN → IN_REVIEW → VERIFIED → CLOSED
- **Filters**: Filter defects by severity or type on the wafer map

## Troubleshooting

**MongoDB Connection Error:**
- Ensure MongoDB is running
- Check `.env` file has correct `MONGODB_URI`

**Port Already in Use:**
- Backend: Change `PORT` in `.env`
- Frontend: It will prompt to use a different port

**CORS Error:**
- Ensure backend is running on port 5000
- Check `api.js` has correct `API_BASE` URL

## Testing the Workflow

1. Go to Wafer W001 (has 15 defects, 9 HIGH severity)
2. Change status to "IN_REVIEW" (starts timer)
3. Filter to show only HIGH severity defects
4. Change status to "VERIFIED" (calculates review time)
5. Go to Dashboard to see updated analytics

## Sample Data Overview

- **W001**: 15 defects (9 HIGH) - Auto-assigned to senior_engineer
- **W002**: 5 defects (all LOW/MED) - Auto-assigned to junior_engineer
- **W003**: 12 defects (9 HIGH) - Auto-assigned to senior_engineer
- **W004**: 3 defects (all LOW/MED) - Auto-assigned to junior_engineer
- **W005**: 6 defects (1 HIGH) - Auto-assigned to junior_engineer

Enjoy exploring the Wafer Defect Review Dashboard! 🎉
