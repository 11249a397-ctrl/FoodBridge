

\# FoodBridge – System Architecture



```mermaid

flowchart TD

&#x20;   A\[Food Donor] --> B\[Frontend Website]

&#x20;   B --> C\[FastAPI Backend]



&#x20;   C --> D\[Data Ingestion]

&#x20;   D --> E\[Pandas Data Cleaning]

&#x20;   E --> F\[NumPy Urgency Calculation]



&#x20;   F --> G\[NGO Matching Engine]

&#x20;   G --> H\[NGO Recommendations]



&#x20;   H --> I\[CSV Data Storage]

&#x20;   I --> J\[Analytics API]



&#x20;   J --> K\[Interactive Dashboard]

&#x20;   K --> L\[Chart.js Visualizations]



&#x20;   M\[NGO Acceptance] --> C

```



\## Architecture Explanation



1\. \*\*Frontend:\*\* Collects donation information.

2\. \*\*FastAPI:\*\* Receives requests and manages application operations.

3\. \*\*Pandas:\*\* Cleans and processes donation data.

4\. \*\*NumPy:\*\* Calculates food urgency scores.

5\. \*\*NGO Matching:\*\* Identifies suitable NGOs.

6\. \*\*CSV:\*\* Stores donation and NGO records.

7\. \*\*Dashboard:\*\* Displays updated statistics and charts.



