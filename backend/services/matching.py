
import pandas as pd
from pathlib import Path

# Locate the project folder
BASE_DIR = Path(__file__).resolve().parents[2]

DONATIONS_FILE = BASE_DIR / "data" / "donations.csv"
NGOS_FILE = BASE_DIR / "data" / "ngos.csv"


def normalize_food(food_type):
    """Convert similar food names into a common category."""

    food = str(food_type).strip().lower()

    aliases = {
        "cooked meals": "meals",
        "cooked food": "meals",
        "prepared meals": "meals",
        "meal": "meals",
        "vegetable": "vegetables",
        "fruit": "fruits"
    }

    return aliases.get(food, food)


def normalize_location(location):
    """Extract the city from a location."""

    return str(location).strip().split(",")[0].lower()


def recommend_ngos(donation_id):

    donations = pd.read_csv(DONATIONS_FILE)
    ngos = pd.read_csv(NGOS_FILE)

    donation = donations[
        donations["donation_id"] == donation_id
    ]

    if donation.empty:
        return []

    donation = donation.iloc[0]

    # Normalize donation details
    food_type = normalize_food(donation["food_type"])
    donor_location = normalize_location(donation["location"])
    quantity = float(donation["quantity_kg"])

    # Normalize NGO details
    ngos["normalized_food"] = ngos["food_preference"].apply(
        normalize_food
    )

    ngos["normalized_location"] = ngos["location"].apply(
        normalize_location
    )

    # Filter NGOs by food compatibility and capacity
    suitable_ngos = ngos[
        (ngos["normalized_food"] == food_type) &
        (ngos["capacity_kg"] >= quantity)
    ].copy()

    if suitable_ngos.empty:
        return []

    # Calculate recommendation scores (maximum 100)
    location_score = (
        (suitable_ngos["normalized_location"] == donor_location)
        .astype(int) * 70
    )

    capacity_score = (
        suitable_ngos["capacity_kg"] / (quantity * 2)
    ).clip(upper=1) * 15

    suitable_ngos["match_score"] = (
        location_score + capacity_score + 15
    ).clip(upper=100).round(2)

    # Explain recommendations
    suitable_ngos["match_reason"] = suitable_ngos.apply(
        lambda row:
        "Same city, compatible food and sufficient capacity"
        if row["normalized_location"] == donor_location
        else
        "Compatible food and sufficient capacity; different city",
        axis=1
    )

    # Sort recommendations by score
    suitable_ngos = suitable_ngos.sort_values(
        by="match_score",
        ascending=False
    )

    # Remove internal columns
    suitable_ngos = suitable_ngos.drop(
        columns=["normalized_food", "normalized_location"]
    )

    return suitable_ngos.to_dict(orient="records")
