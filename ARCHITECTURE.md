# System Architecture

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         FRONTEND                             │
│                    React Application                         │
│                   (Port 3000)                                │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │  Dashboard   │  │  Wafer List  │  │    Upload    │      │
│  │     Page     │  │     Page     │  │     Page     │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│                                                               │
│  ┌──────────────────────────────────────────────────┐       │
│  │          Wafer Detail Page                        │       │
│  │  ┌────────────┐  ┌──────────────────────────┐   │       │
│  │  │ Wafer Info │  │     WaferMap Component   │   │       │
│  │  │  & Actions │  │    (SVG Visualization)   │   │       │
│  │  └────────────┘  └──────────────────────────┘   │       │
│  └──────────────────────────────────────────────────┘       │
│                                                               │
│  ┌──────────────────────────────────────────────────┐       │
│  │              API Service Layer                    │       │
│  │         (Axios HTTP Client)                       │       │
│  └──────────────────────────────────────────────────┘       │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ HTTP/REST
                            │
┌─────────────────────────────────────────────────────────────┐
│                         BACKEND                              │
│                  Express.js Server                           │
│                    (Port 5000)                               │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Wafers     │  │   Defects    │  │  Analytics   │      │
│  │   Routes     │  │   Routes     │  │   Routes     │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│         │                  │                  │              │
│         └──────────────────┴──────────────────┘              │
│                            │                                  │
│  ┌─────────────────────────────────────────────────┐        │
│  │           Business Logic Layer                   │        │
│  │  • Auto-assign engineers                         │        │
│  │  • Review time calculation                       │        │
│  │  • File upload processing                        │        │
│  └─────────────────────────────────────────────────┘        │
│                            │                                  │
│  ┌──────────────┐  ┌──────────────┐                         │
│  │    Wafer     │  │    Defect    │                         │
│  │    Model     │  │    Model     │                         │
│  └──────────────┘  └──────────────┘                         │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ Mongoose ODM
                            │
┌─────────────────────────────────────────────────────────────┐
│                       DATABASE                               │
│                   MongoDB Server                             │
│                 (Port 27017)                                 │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌──────────────────┐      ┌──────────────────┐            │
│  │  wafers          │      │  defects         │            │
│  │  Collection      │      │  Collection      │            │
│  │                  │      │                  │            │
│  │  • waferId       │      │  • waferId (FK)  │            │
│  │  • lotId         │      │  • x, y coords   │            │
│  │  • status        │      │  • defectType    │            │
│  │  • assignedTo    │      │  • severity      │            │
│  │  • reviewTime    │      │  • classified    │            │
│  └──────────────────┘      └──────────────────┘            │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

## Data Flow

### 1. Upload Workflow
```
User → Upload Page → File Selection → FormData
  ↓
Backend /api/wafers/upload
  ↓
Parse JSON/CSV → Extract Wafers & Defects
  ↓
For each Wafer:
  • Count HIGH severity defects
  • Auto-assign engineer (>10 HIGH = senior)
  • Save to MongoDB
  ↓
Success Response → Redirect to Wafer List
```

### 2. Review Workflow
```
Wafer Detail Page → Change Status Button
  ↓
Status: OPEN → IN_REVIEW
  • Set reviewStart timestamp
  ↓
Status: IN_REVIEW → VERIFIED
  • Set reviewEnd timestamp
  • Calculate reviewTimeMinutes
  • Trigger pre-save hook
  ↓
Update MongoDB → Refresh UI
```

### 3. Analytics Flow
```
Dashboard Page Load
  ↓
Parallel API Calls:
  • GET /api/analytics/summary
  • GET /api/analytics/defect-types
  ↓
Backend Aggregation:
  • Count wafers by status
  • Calculate avg review time
  • Group defects by type
  ↓
Return JSON → Render Charts (Recharts)
```

## Component Hierarchy

```
App.jsx
├── Navigation
│   ├── Dashboard Link
│   ├── Wafers Link
│   └── Upload Link
│
└── Routes
    ├── / → DashboardPage
    │   ├── Stats Cards (4)
    │   ├── PieChart (Status)
    │   └── BarChart (Defect Types)
    │
    ├── /wafers → WaferListPage
    │   ├── Filters (Status, LotID)
    │   └── Wafer Table
    │
    ├── /wafer/:id → WaferDetailPage
    │   ├── Wafer Info Panel
    │   ├── Actions Panel
    │   │   ├── Status Buttons
    │   │   └── Engineer Dropdown
    │   ├── WaferMap Component
    │   │   ├── SVG Circle
    │   │   ├── Defect Dots
    │   │   └── Tooltips
    │   └── Defect List Table
    │
    └── /upload → UploadPage
        ├── File Input
        ├── Upload Button
        └── Format Example
```

## API Endpoints Map

```
/api
├── /wafers
│   ├── GET    /              → List all wafers (with filters)
│   ├── GET    /:waferId      → Get single wafer
│   ├── POST   /upload        → Upload JSON/CSV file
│   ├── PATCH  /:waferId/status → Update status/assignment
│   └── GET    /:waferId/defects → Get wafer defects (with filters)
│
├── /defects
│   └── PATCH  /:id           → Update defect properties
│
└── /analytics
    ├── GET    /summary       → Dashboard summary stats
    ├── GET    /defect-types  → Defect type distribution
    └── GET    /review-times  → Review time data
```

## State Management

### Frontend State
```
DashboardPage
├── summary (object)
└── defectTypes (array)

WaferListPage
├── wafers (array)
└── filters (object)

WaferDetailPage
├── wafer (object)
├── defects (array)
├── filters (object)
└── filteredDefects (array)

UploadPage
├── file (File object)
├── uploading (boolean)
└── message (string)
```

## Database Schema Relationships

```
┌─────────────────┐
│     Wafer       │
│─────────────────│
│ waferId (PK)    │◄─────┐
│ lotId           │      │
│ device          │      │ 1:N
│ status          │      │
│ assignedTo      │      │
│ reviewStart     │      │
│ reviewEnd       │      │
│ reviewTimeMin   │      │
└─────────────────┘      │
                         │
                         │
┌─────────────────┐      │
│     Defect      │      │
│─────────────────│      │
│ _id (PK)        │      │
│ waferId (FK)    │──────┘
│ x, y            │
│ defectType      │
│ severity        │
│ classified      │
└─────────────────┘
```

## Security & Performance

### Security Measures
- CORS enabled for frontend origin
- Input validation on all routes
- Mongoose schema validation
- File type validation on upload

### Performance Optimizations
- Database indexing on waferId
- Aggregation pipelines for analytics
- Parallel API calls on frontend
- Efficient SVG rendering
- Filtered queries to reduce data transfer

## Deployment Considerations

### Environment Variables
```
Backend (.env):
- PORT=5000
- MONGODB_URI=mongodb://localhost:27017/wafer-defect-db

Frontend:
- REACT_APP_API_URL=http://localhost:5000/api
```

### Production Checklist
- [ ] Set NODE_ENV=production
- [ ] Use MongoDB Atlas for cloud database
- [ ] Enable HTTPS
- [ ] Add authentication/authorization
- [ ] Implement rate limiting
- [ ] Add logging (Winston/Morgan)
- [ ] Set up monitoring (PM2)
- [ ] Configure CORS for production domain
- [ ] Optimize bundle size
- [ ] Enable compression

## Technology Decisions

| Requirement | Technology | Rationale |
|-------------|-----------|-----------|
| Frontend Framework | React 18 | Component-based, hooks, large ecosystem |
| Routing | React Router v6 | Standard for React SPAs |
| Charts | Recharts | React-native, composable, responsive |
| HTTP Client | Axios | Promise-based, interceptors, clean API |
| Backend Framework | Express | Minimal, flexible, widely adopted |
| Database | MongoDB | Document model fits wafer/defect structure |
| ODM | Mongoose | Schema validation, middleware hooks |
| File Upload | Multer | Express middleware, handles multipart |
| CSV Parsing | csv-parser | Stream-based, efficient |

## Scalability Path

### Phase 1 (Current)
- Single server deployment
- Local MongoDB
- 100s of wafers

### Phase 2 (Growth)
- Load balancer
- MongoDB replica set
- Redis caching
- 1000s of wafers

### Phase 3 (Enterprise)
- Microservices architecture
- MongoDB sharding
- Message queue (RabbitMQ)
- CDN for static assets
- 10,000s+ wafers
