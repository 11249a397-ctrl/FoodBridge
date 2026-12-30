
import pandas as pd
from pathlib import Path
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

router = APIRouter()

BASE_DIR = Path(__file__).resolve().parents[2]
DONATIONS_FILE = BASE_DIR / "data" / "donations.csv"


class Donation(BaseModel):
    donor: str
    food_type: str
    quantity_kg: float
    location: str
    expiry_hours: int


@router.get("/donations")
def get_donations():
    donations = pd.read_csv(DONATIONS_FILE)
    return donations.to_dict(orient="records")


@router.post("/donate")
def add_donation(donation: Donation):
    donations = pd.read_csv(DONATIONS_FILE)

    new_id = (
        int(donations["donation_id"].max()) + 1
        if not donations.empty else 1
    )

    urgency_score = max(
        0,
        min(100, 100 - donation.expiry_hours * 5)
    )

    new_donation = {
        "donation_id": new_id,
        "donor": donation.donor,
        "food_type": donation.food_type,
        "quantity_kg": donation.quantity_kg,
        "location": donation.location,
        "expiry_hours": donation.expiry_hours,
        "status": "Pending",
        "urgency_score": urgency_score
    }

    donations = pd.concat(
        [donations, pd.DataFrame([new_donation])],
        ignore_index=True
    )

    donations.to_csv(DONATIONS_FILE, index=False)

    return {
        "message": "Donation added successfully!",
        "donation_id": new_id
    }


@router.post("/accept/{donation_id}")
def accept_donation(donation_id: int):
    donations = pd.read_csv(DONATIONS_FILE)

    matching = donations.index[
        donations["donation_id"] == donation_id
    ]

    if len(matching) == 0:
        raise HTTPException(
            status_code=404,
            detail="Donation not found."
        )

    index = matching[0]

    if donations.at[index, "status"] == "Accepted":
        raise HTTPException(
            status_code=400,
            detail="Donation already accepted."
        )

    donations.at[index, "status"] = "Accepted"
    donations.to_csv(DONATIONS_FILE, index=False)

    return {
        "message": "Donation accepted successfully!",
        "donation_id": donation_id,
        "status": "Accepted"
    }
