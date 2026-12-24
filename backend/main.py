
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import pandas as pd

from backend.services.pipeline import process_donations, get_analytics
from backend.services.matching import recommend_ngos

app = FastAPI(title="FoodBridge API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

DONATIONS_FILE = "data/donations.csv"


class Donation(BaseModel):
    donor: str
    food_type: str
    quantity_kg: float
    location: str
    expiry_hours: float


@app.get("/")
def home():
    return {"message": "Welcome to FoodBridge API!"}


@app.get("/donations")
def get_donations():
    df = process_donations()
    return df.to_dict(orient="records")


@app.get("/analytics")
def analytics():
    return get_analytics()


@app.get("/recommend/{donation_id}")
def recommendations(donation_id: int):
    return recommend_ngos(donation_id)


@app.post("/donate")
def add_donation(donation: Donation):
    if donation.quantity_kg <= 0 or donation.expiry_hours <= 0:
        raise HTTPException(
            status_code=400,
            detail="Quantity and expiry must be positive."
        )

    df = pd.read_csv(DONATIONS_FILE)

    new_id = int(df["donation_id"].max()) + 1 if not df.empty else 1

    new_record = {
        "donation_id": new_id,
        "donor": donation.donor,
        "food_type": donation.food_type,
        "quantity_kg": donation.quantity_kg,
        "location": donation.location,
        "expiry_hours": donation.expiry_hours,
        "status": "Pending"
    }

    df = pd.concat([df, pd.DataFrame([new_record])], ignore_index=True)
    df.to_csv(DONATIONS_FILE, index=False)

    return {
        "message": "Donation added successfully!",
        "donation_id": new_id
    }


@app.post("/accept/{donation_id}")
def accept_donation(donation_id: int):
    df = pd.read_csv(DONATIONS_FILE)

    if not (df["donation_id"] == donation_id).any():
        raise HTTPException(status_code=404, detail="Donation not found.")

    if df.loc[df["donation_id"] == donation_id, "status"].iloc[0] == "Accepted":
        raise HTTPException(status_code=400, detail="Donation already accepted.")

    df.loc[df["donation_id"] == donation_id, "status"] = "Accepted"
    df.to_csv(DONATIONS_FILE, index=False)

    return {"message": "Donation accepted successfully!"}
