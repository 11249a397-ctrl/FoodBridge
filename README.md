\# FoodBridge – AI-Powered Food Waste Redistribution Platform



\## 1. Project Overview



FoodBridge is an AI-powered food redistribution platform designed to reduce food wastage by connecting food donors with suitable NGOs.



Restaurants, hotels and grocery stores can submit surplus food donations. The platform processes donation data, calculates food urgency scores, recommends suitable NGOs and tracks donation acceptance through an interactive dashboard.



The application is deployed online and uses a PostgreSQL database for persistent data storage.



\## 2. Problem Statement



Large quantities of edible food are wasted by restaurants and food businesses, while many people face food insecurity.



FoodBridge aims to improve food redistribution through data processing, intelligent NGO matching and analytics.



\## 3. Objectives



\- Reduce avoidable food wastage.

\- Connect food donors with suitable NGOs.

\- Process and clean donation data.

\- Calculate food urgency scores.

\- Recommend NGOs based on food type, location and capacity.

\- Maintain donation records using a relational database.

\- Display updated information through an interactive dashboard.



\## 4. Technologies Used



| Technology | Purpose |

|---|---|

| Python | Backend programming |

| Pandas | Data cleaning and processing |

| NumPy | Numerical calculations |

| FastAPI | REST API development |

| PostgreSQL | Database management |

| Supabase | Cloud database hosting |

| HTML | Website structure |

| CSS | Website styling |

| JavaScript | Frontend functionality |

| Chart.js | Interactive visualizations |

| Render | Backend deployment |

| Netlify | Frontend deployment |

| Git \& GitHub | Version control |



\## 5. Main Features



1\. \*\*Food Donation:\*\* Submit surplus food details through a website form.

2\. \*\*Data Processing:\*\* Clean donation records and remove duplicate or invalid entries.

3\. \*\*Urgency Calculation:\*\* Calculate urgency scores based on food expiry time using NumPy.

4\. \*\*NGO Matching:\*\* Recommend suitable NGOs based on food type, location and available capacity.

5\. \*\*Donation Acceptance:\*\* Allow donations to be marked as accepted.

6\. \*\*Analytics Dashboard:\*\* Display donation statistics and food distribution information.

7\. \*\*Automatic Updates:\*\* Refresh dashboard information every five seconds.

8\. \*\*Persistent Storage:\*\* Store donation records in Supabase PostgreSQL.



\## 6. Data Engineering Pipeline



The project follows these stages:



1\. \*\*Data Ingestion:\*\* Collect donation information through the frontend.

2\. \*\*Data Cleaning:\*\* Remove duplicate and invalid records using Pandas.

3\. \*\*Data Transformation:\*\* Calculate food urgency scores using NumPy.

4\. \*\*Data Matching:\*\* Identify suitable NGOs using rule-based matching.

5\. \*\*Data Storage:\*\* Store and retrieve donation records from Supabase PostgreSQL.

6\. \*\*Data Visualization:\*\* Display processed information through dashboard statistics and charts.



\## 7. NGO Matching Logic



The recommendation system considers three major factors:



\- Food type compatibility.

\- NGO storage capacity.

\- Location similarity.



Suitable NGOs are filtered based on food compatibility and available capacity.

