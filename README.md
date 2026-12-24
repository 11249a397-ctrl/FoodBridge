

\# FoodBridge – AI-Powered Food Waste Redistribution Platform



\## 1. Project Overview



FoodBridge is a food redistribution platform designed to reduce food wastage by connecting food donors with suitable NGOs.



Restaurants, hotels and grocery stores can submit surplus food donations. The platform processes donation data, calculates food urgency, recommends suitable NGOs and tracks donation acceptance through an interactive dashboard.



\## 2. Problem Statement



Large quantities of edible food are wasted by restaurants and food businesses, while many people face food insecurity.



FoodBridge aims to improve food redistribution through data processing, intelligent NGO matching and analytics.



\## 3. Objectives



\- Reduce avoidable food wastage.

\- Connect food donors with suitable NGOs.

\- Process and clean donation data.

\- Calculate food urgency scores.

\- Recommend NGOs based on food type, location and capacity.

\- Display real-time dashboard updates.



\## 4. Technologies Used



| Technology | Purpose |

|---|---|

| Python | Backend programming |

| Pandas | Data processing |

| NumPy | Numerical calculations |

| FastAPI | REST API development |

| HTML | Website structure |

| CSS | Website design |

| JavaScript | Frontend functionality |

| Chart.js | Interactive charts |

| CSV | Data storage |



\## 5. Main Features



1\. Food Donation: Submit food details through a website form.

2\. Data Processing: Clean donation records and remove duplicates.

3\. Urgency Calculation: Calculate urgency scores based on expiry time.

4\. NGO Matching: Recommend NGOs based on food preference, location and capacity.

5\. Donation Acceptance: Allow donations to be marked as accepted.

6\. Analytics Dashboard: Display donation statistics and food distribution.

7\. Automatic Updates: Refresh dashboard data every five seconds.



\## 6. Data Engineering Pipeline



The project follows these stages:



1\. Data Ingestion – Collect donation information.

2\. Data Cleaning – Remove duplicate and invalid records.

3\. Data Transformation – Calculate urgency scores.

4\. Data Matching – Identify suitable NGOs.

5\. Data Storage – Save donation records in CSV files.

6\. Data Visualization – Display processed information through charts.



\## 7. NGO Matching Logic



The recommendation system considers:



\- Food type compatibility.

\- NGO storage capacity.

\- Location similarity.



A matching score is calculated to rank suitable NGOs.



Note: The current prototype uses rule-based intelligent matching, not a trained machine learning model.



\## 8. Project Architecture



Donor / NGO

&#x20;   |

&#x20;   v

HTML + CSS + JavaScript

&#x20;   |

&#x20;   v

FastAPI REST API

&#x20;   |

&#x20;   v

Python Data Processing

&#x20;   |

&#x20;   +---- Pandas Data Cleaning

&#x20;   |

&#x20;   +---- NumPy Urgency Calculation

&#x20;   |

&#x20;   +---- NGO Matching

&#x20;   |

&#x20;   v

CSV Data Storage

&#x20;   |

&#x20;   v

Analytics Dashboard

&#x20;   |

&#x20;   v

Chart.js Visualizations



\## 9. How to Run



\### Step 1: Activate virtual environment



venv\\Scripts\\activate



\### Step 2: Start backend



py -m uvicorn backend.main:app --reload



\### Step 3: Start frontend



py -m http.server 5500 --directory frontend



\### Step 4: Open website



http://127.0.0.1:5500



\### API Documentation



http://127.0.0.1:8000/docs



\## 10. Future Enhancements



\- Integrate a machine learning-based NGO recommendation model.

\- Use a relational database instead of CSV storage.

\- Add NGO registration and authentication.

\- Integrate Google Maps for location-based matching.

\- Add email and SMS notifications.

\- Deploy the platform online.



\## 11. Conclusion



FoodBridge demonstrates how data engineering, backend APIs and interactive visualizations can work together to address a real-world food waste problem.



The platform provides an end-to-end prototype for collecting, processing, matching and monitoring food donations.



