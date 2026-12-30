# FoodBridge – System Architecture

## 1. Architecture Overview

FoodBridge follows a three-tier architecture consisting of a frontend, backend and database.

## 2. System Architecture Diagram

```mermaid
flowchart TD
    A[Food Donor / NGO] --> B[Frontend - HTML, CSS, JavaScript]
    B --> C[FastAPI REST API]

    C --> D[Data Processing Pipeline]

    D --> E[Pandas - Data Cleaning]
    D --> F[NumPy - Urgency Calculation]
    D --> G[NGO Recommendation Engine]

    E --> H[Supabase PostgreSQL]
    F --> H
    G --> H

    H --> I[Analytics API]
    I --> J[Dashboard]
    J --> K[Chart.js Visualizations]

    L[Netlify] -. Hosts .-> B
    M[Render] -. Hosts .-> C
