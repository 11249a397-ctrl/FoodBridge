
import pandas as pd

NGOS_FILE = "data/ngos.csv"


def recommend_ngos(donation_id):
    donations = pd.read_csv("data/donations.csv")
    ngos = pd.read_csv(NGOS_FILE)

    donation = donations[
        donations["donation_id"] == donation_id
    ]

    if donation.empty:
        return []

    donation = donation.iloc[0]

    suitable_ngos = ngos[
        (ngos["food_preference"] == donation["food_type"]) &
        (ngos["capacity_kg"] >= donation["quantity_kg"])
    ].copy()

    if suitable_ngos.empty:
        return []

    # Score NGOs based on location and capacity
    suitable_ngos["match_score"] = (
        (suitable_ngos["location"] == donation["location"]).astype(int) * 70
        + (suitable_ngos["capacity_kg"] / 100 * 30).clip(0, 30)
    )

    suitable_ngos = suitable_ngos.sort_values(
        by="match_score",
        ascending=False
    )

    return suitable_ngos.to_dict(orient="records")
