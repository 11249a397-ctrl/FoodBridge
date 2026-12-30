
const API_URL = "https://foodbridge-83ai.onrender.com";
const API = API_URL;
let statusChart = null;
let foodChart = null;


// LOAD DASHBOARD DATA

async function loadDashboard() {
    try {
        const [analyticsResponse, donationsResponse] =
            await Promise.all([
                fetch(`${API}/analytics`),
                fetch(`${API}/donations`)
            ]);

        if (!analyticsResponse.ok || !donationsResponse.ok) {
            throw new Error("Unable to load dashboard data.");
        }

        const analytics = await analyticsResponse.json();
        const donations = await donationsResponse.json();

        document.getElementById("totalDonations").textContent =
            analytics.total_donations;

        document.getElementById("totalFood").textContent =
            analytics.total_food_kg + " kg";

        document.getElementById("pending").textContent =
            analytics.pending_donations;

        document.getElementById("accepted").textContent =
            analytics.accepted_donations;

        displayDonations(donations);
        updateCharts(donations);
        updateRecommendationOptions(donations);

    } catch (error) {
        console.error("Dashboard error:", error);

        document.getElementById("formMessage").textContent =
            "Cannot connect to backend. Check whether FastAPI is running.";
    }
}


// DISPLAY DONATIONS

function displayDonations(donations) {
    const table = document.getElementById("donationTable");

    table.replaceChildren();

    donations.forEach(donation => {
        const row = document.createElement("tr");

        const values = [
            donation.donation_id,
            donation.donor,
            donation.food_type,
            `${donation.quantity_kg} kg`,
            `${donation.urgency_score ?? "N/A"}/100`
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        // STATUS

        const statusCell = document.createElement("td");
        const badge = document.createElement("span");

        badge.className =
            "status-badge " +
            (donation.status === "Accepted" ? "accepted" : "pending");

        badge.textContent = donation.status;

        statusCell.appendChild(badge);
        row.appendChild(statusCell);

        // ACCEPT BUTTON

        const actionCell = document.createElement("td");
        const button = document.createElement("button");

        button.className = "accept-btn";

        if (donation.status === "Accepted") {
            button.textContent = "Accepted";
            button.disabled = true;
        } else {
            button.textContent = "Accept";

            button.addEventListener("click", () => {
                acceptDonation(donation.donation_id, button);
            });
        }

        actionCell.appendChild(button);
        row.appendChild(actionCell);

        table.appendChild(row);
    });
}


// ACCEPT DONATION

async function acceptDonation(id, button) {
    button.disabled = true;
    button.textContent = "Processing...";

    try {
        const response = await fetch(`${API}/accept/${id}`, {
            method: "POST"
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.detail || "Acceptance failed.");
        }

        alert("Donation accepted successfully!");

        await loadDashboard();

    } catch (error) {
        alert(error.message);

        button.disabled = false;
        button.textContent = "Accept";
    }
}


// DONATION FORM

document.getElementById("donationForm")
    .addEventListener("submit", async function(event) {

    event.preventDefault();

    const message = document.getElementById("formMessage");

    const donation = {
        donor: document.getElementById("donor").value.trim(),
        food_type: document.getElementById("foodType").value,
        quantity_kg: Number(document.getElementById("quantity").value),
        location: document.getElementById("location").value.trim(),
        expiry_hours: Number(document.getElementById("expiry").value)
    };

    message.textContent = "Submitting donation...";

    try {
        const response = await fetch(`${API}/donate`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(donation)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.detail || "Donation failed.");
        }

        message.textContent =
            `Donation submitted successfully! ID: ${result.donation_id}`;

        this.reset();

        await loadDashboard();

    } catch (error) {
        message.textContent = error.message;
    }
});


// NGO RECOMMENDATION DROPDOWN

function updateRecommendationOptions(donations) {
    const select = document.getElementById("recommendDonation");
    const currentValue = select.value;

    select.replaceChildren();

    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "Choose a donation";

    select.appendChild(placeholder);

    donations
        .filter(donation => donation.status === "Pending")
        .forEach(donation => {

            const option = document.createElement("option");

            option.value = donation.donation_id;

            option.textContent =
                `#${donation.donation_id} - ${donation.donor} ` +
                `(${donation.food_type}, ${donation.quantity_kg} kg)`;

            select.appendChild(option);
        });

    if ([...select.options].some(
        option => option.value === currentValue
    )) {
        select.value = currentValue;
    }
}


// FIND MATCHING NGOS

document.getElementById("recommendButton")
    .addEventListener("click", async function() {

    const id = document.getElementById("recommendDonation").value;
    const results = document.getElementById("ngoResults");

    results.replaceChildren();

    if (!id) {
        results.textContent = "Please select a donation first.";
        return;
    }

    results.textContent = "Finding suitable NGOs...";

    try {
        const response = await fetch(`${API}/recommend/${id}`);

        const ngos = await response.json();

        if (!response.ok) {
            throw new Error(
                ngos.detail || "Could not get recommendations."
            );
        }

        results.replaceChildren();

        if (ngos.length === 0) {
            results.textContent =
                "No suitable NGOs found for this donation.";
            return;
        }

        const heading = document.createElement("h3");
        heading.textContent = "Recommended NGOs";

        results.appendChild(heading);

        ngos.forEach(ngo => {

            const card = document.createElement("div");
            card.className = "ngo-card";

            const name = document.createElement("h4");
            name.textContent = ngo.ngo_name;

            const location = document.createElement("p");
            location.textContent = "Location: " + ngo.location;

            const capacity = document.createElement("p");
            capacity.textContent =
                "Available capacity: " + ngo.capacity_kg + " kg";

            const score = document.createElement("p");
            score.className = "score";
            score.textContent =
                "Match score: " +
                Number(ngo.match_score).toFixed(1) + "%";

            const reason = document.createElement("p");
            reason.textContent =
                "Why recommended: " +
                (ngo.match_reason || "Compatible food and capacity");

            card.append(
                name,
                location,
                capacity,
                score,
                reason
            );

            results.appendChild(card);
        });

    } catch (error) {
        results.textContent = error.message;
    }
});


// DASHBOARD CHARTS

function updateCharts(donations) {

    const pending = donations.filter(
        donation => donation.status === "Pending"
    ).length;

    const accepted = donations.filter(
        donation => donation.status === "Accepted"
    ).length;

    const foodTypes = {};

    donations.forEach(donation => {

        foodTypes[donation.food_type] =
            (foodTypes[donation.food_type] || 0) +
            Number(donation.quantity_kg);

    });

    if (statusChart) {
        statusChart.destroy();
    }

    if (foodChart) {
        foodChart.destroy();
    }

    // DONATION STATUS CHART

    statusChart = new Chart(
        document.getElementById("statusChart"),
        {
            type: "doughnut",

            data: {
                labels: ["Pending", "Accepted"],

                datasets: [{
                    data: [pending, accepted],
                    backgroundColor: ["#f4bd55", "#16845b"],
                    borderWidth: 0
                }]
            },

            options: {
                responsive: true,

                plugins: {
                    legend: {
                        position: "bottom"
                    }
                }
            }
        }
    );


    // FOOD DISTRIBUTION CHART

    foodChart = new Chart(
        document.getElementById("foodChart"),
        {
            type: "bar",

            data: {
                labels: Object.keys(foodTypes),

                datasets: [{
                    label: "Food quantity (kg)",
                    data: Object.values(foodTypes),
                    backgroundColor: "#16845b",
                    borderRadius: 6
                }]
            },

            options: {
                responsive: true,

                plugins: {
                    legend: {
                        display: false
                    }
                },

                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        }
    );
}


// INITIAL LOAD

loadDashboard();


// AUTOMATIC REFRESH EVERY 5 SECONDS

setInterval(loadDashboard, 5000);
