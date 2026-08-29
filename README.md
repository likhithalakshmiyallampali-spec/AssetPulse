# AssetPulse — Enterprise Stock Ledger & Asset Tracking Platform

**Domain Selection:** Productivity & Inventory (Asset tracking & inventory management)

AssetPulse is a production-grade, full-stack inventory management and asset tracking platform designed to provide real-time asset monitoring, automated threshold alerts, an immutable movement ledger, and live analytics.

---

##  Mandatory Artifact Links

* **Source Code Repository:** [GitHub Repository](https://github.com/likhithalakshmiyallampali-spec/AssetPulse)[cite: 1]
* **Docker Hub Public Image:** [likhi97/assetpulse-api:v1](https://hub.docker.com/r/likhi97/assetpulse-api)[cite: 1]

---

## System Architecture & Multi-Tier Flow

The application implements a strict 6-step multi-tier execution flow:

```text
[ React Frontend UI ]
        │  1. User interaction / form submission
        ▼
[ Structured REST API Request ]
        │  2. HTTP Request (Axios / JSON)
        ▼
[ FastAPI Backend Application ]
        │  3. Business logic execution & Pydantic schema validation
        ▼
[ SQLite Persistence Layer ]
        │  4. CRUD operations & data integrity checks via SQLAlchemy
        ▼
[ Serialized API Response ]
        │  5. HTTP Status Code & serialized JSON response
        ▼
[ Dynamic UI Rendering ]
        │  6. React updates state, re-renders charts, & triggers toast notifications


##Technology Stack
Backend Layer: Python, FastAPI, Pydantic, SQLAlchemy, Uvicorn 
Frontend Layer: React.js, JavaScript, Vite, Chart.js, Lucide Icons  
Database Layer: SQLite (Relational Database) 
DevOps & Containerization: Docker, Docker Hub, Git  

##Docker Setup & Run Instructions
You can run the fully containerized backend directly from Docker Hub without local Python dependencies
# Pull the public image from Docker Hub
docker pull likhi97/assetpulse-api:v1
# Run the container on port 8000
docker run -d -p 8000:8000 --name assetpulse-backend likhi97/assetpulse-api:v1

Interactive Swagger UI: http://localhost:8000/docs
Alternative ReDoc UI: http://localhost:8000/redoc

##Local Installation & Development Guide
1. Backend Setup (FastAPI)
cd backend

# Create and activate virtual environment
python -m venv venv
.\venv\Scripts\activate       # On Windows
# source venv/bin/activate    # On Linux/macOS

# Install dependencies and launch API server[cite: 1]
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
Backend API will be accessible at: http://localhost:8000

##2. Frontend Setup (React + Vite)
Open a new terminal window:
cd frontend
# Install Node modules and launch development server[cite: 1]
npm install
npm run dev
Frontend Dashboard will be accessible at: http://localhost:5173

##REST API Directory
The GET /api/assets endpoint retrieves all tracked inventory items with support for search and category filters, returning a 200 OK status code.

The POST /api/assets endpoint registers a new asset containing its SKU, category, initial quantity, unit price, and minimum safe threshold, returning a 201 Created status code upon successful creation.

The POST /api/stock/adjust endpoint processes stock movements for either STOCK_IN or STOCK_OUT actions with business logic validation to prevent negative inventory, returning a 200 OK status code on success or a 400 Bad Request if constraints fail.

The GET /api/transactions endpoint fetches the complete historical audit ledger of all recorded stock adjustments and movements, returning a 200 OK status code.


##Application Preview & Visual Interface
1. Live Inventory Catalog & Asset Registration
Tabular asset catalog with real-time stock levels and dynamic health status badges.

2. Stock Movement & Audit Ledger Trail
Timestamped ledger tracking stock adjustments, delta quantities, and transaction notes.

3. Visual Category Analytics
Interactive Bar and Doughnut charts powered by Chart.js displaying stock volume by category[.

4. Interactive API Documentation (Swagger UI)
Full interactive REST API playground at /docs.

