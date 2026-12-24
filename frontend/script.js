
const API = "http://127.0.0.1:8000";

let statusChart = null;
let foodChart = null;

async function loadDashboard() {
    try {
        const [analyticsResponse, donationsResponse] =
            await Promise.all([
                fetch(`${API}/analytics`),
                fetch(`${API}/donations`)
            ]);

        if (!analyticsResponse.ok || !donationsResponse.ok) {
            throw new Error("Could not load dashboard data");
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
        console.error(error);
        document.getElementById("formMessage").textContent =
            "Cannot connect to server. Please check FastAPI.";
    }
}


function displayDonations(donations) {
    const table = document.getElementById("donationTable");

    table.replaceChildren();

    donations.forEach(donation => {
        const row = document.createElement("tr");

        const values = [
            donation.donor,
            donation.food_type,
            `${donation.quantity_kg} kg`,
            `${donation.urgency_score}/100`
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const statusCell = document.createElement("td");
        const badge = document.createElement("span");

        badge.className =
            "status-badge " +
            (donation.status === "Accepted" ? "accepted" : "pending");

        badge.textContent = donation.status;
        statusCell.appendChild(badge);
        row.appendChild(statusCell);

        const actionCell = document.createElement("td");
        const button = document.createElement("button");

        button.className = "accept-btn";
        button.textContent =
            donation.status === "Accepted" ? "Accepted" : "Accept";

        button.disabled = donation.status === "Accepted";

        if (donation.status !== "Accepted") {
            button.addEventListener("click", () => {
                acceptDonation(donation.donation_id);
            });
        }

        actionCell.appendChild(button);
        row.appendChild(actionCell);

        table.appendChild(row);
    });
}


async function acceptDonation(id) {
    try {
        const response = await fetch(`${API}/accept/${id}`, {
            method: "POST"
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.detail || "Acceptance failed");
        }

        alert("Donation accepted successfully!");
        await loadDashboard();

    } catch (error) {
        alert(error.message);
    }
}


// DONATION FORM

document.getElementById("donationForm")
    .addEventListener("submit", async function(event) {

    event.preventDefault();

    const donation = {
        donor: document.getElementById("donor").value.trim(),
        food_type: document.getElementById("foodType").value,
        quantity_kg: Number(document.getElementById("quantity").value),
        location: document.getElementById("location").value,
        expiry_hours: Number(document.getElementById("expiry").value)
    };

    const message = document.getElementById("formMessage");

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
            throw new Error(result.detail || "Donation failed");
        }

        message.textContent =
            "Donation submitted successfully! ID: " + result.donation_id;

        this.reset();

        await loadDashboard();

    } catch (error) {
        message.textContent = error.message;
    }
});


// NGO RECOMMENDATIONS

function updateRecommendationOptions(donations) {
    const select = document.getElementById("recommendDonation");
    const currentValue = select.value;

    select.replaceChildren();

    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "Choose a donation";
    select.appendChild(placeholder);

    donations
        .filter(d => d.status === "Pending")
        .forEach(donation => {
            const option = document.createElement("option");

            option.value = donation.donation_id;
            option.textContent =
                `#${donation.donation_id} - ${donation.donor} (${donation.food_type})`;

            select.appendChild(option);
        });

    if ([...select.options].some(o => o.value === currentValue)) {
        select.value = currentValue;
    }
}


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

        if (!response.ok) {
            throw new Error("Could not get recommendations");
        }

        const ngos = await response.json();

        results.replaceChildren();

        if (ngos.length === 0) {
            results.textContent = "No suitable NGOs found.";
            return;
        }

        const heading = document.createElement("h3");
        heading.textContent = "Recommended NGOs";
        heading.style.marginTop = "25px";
        results.appendChild(heading);

        ngos.forEach(ngo => {
            const card = document.createElement("div");
            card.className = "ngo-card";

            const name = document.createElement("h4");
            name.textContent = ngo.ngo_name;

            const location = document.createElement("p");
            location.textContent = "Location: " + ngo.location;

            const capacity = document.createElement("p");
            capacity.textContent = "Capacity: " + ngo.capacity_kg + " kg";

            const score = document.createElement("p");
            score.className = "score";
            score.textContent = "Match score: " +
                Number(ngo.match_score).toFixed(1) + "%";

            card.append(name, location, capacity, score);
            results.appendChild(card);
        });

    } catch (error) {
        results.textContent = error.message;
    }
});


// DASHBOARD CHARTS

function updateCharts(donations) {
    const pending = donations.filter(
        d => d.status === "Pending"
    ).length;

    const accepted = donations.filter(
        d => d.status === "Accepted"
    ).length;

    const foodTypes = {};

    donations.forEach(donation => {
        foodTypes[donation.food_type] =
            (foodTypes[donation.food_type] || 0) +
            Number(donation.quantity_kg);
    });

    if (statusChart) statusChart.destroy();
    if (foodChart) foodChart.destroy();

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
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        position: "bottom"
                    }
                }
            }
        }
    );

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
                maintainAspectRatio: true,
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


// INITIAL LOAD + AUTOMATIC REFRESH

loadDashboard();

setInterval(loadDashboard, 5000);
