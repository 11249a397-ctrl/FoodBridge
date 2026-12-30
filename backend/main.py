
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from backend.database import get_connection
from backend.services.pipeline import process_donations, get_analytics
from backend.services.matching import recommend_ngos

app = FastAPI(title="FoodBridge API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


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

    with get_connection() as conn:
        with conn.cursor() as cursor:
            cursor.execute(
                """
                INSERT INTO donations
                (donor, food_type, quantity_kg, location,
                 expiry_hours, status)
                VALUES (%s, %s, %s, %s, %s, %s)
                RETURNING donation_id
                """,
                (
                    donation.donor,
                    donation.food_type,
                    donation.quantity_kg,
                    donation.location,
                    donation.expiry_hours,
                    "Pending"
                )
            )

            new_id = cursor.fetchone()["donation_id"]

    return {
        "message": "Donation added successfully!",
        "donation_id": new_id
    }


@app.post("/accept/{donation_id}")
def accept_donation(donation_id: int):

    with get_connection() as conn:
        with conn.cursor() as cursor:

            cursor.execute(
                """
                UPDATE donations
                SET status = 'Accepted'
                WHERE donation_id = %s
                AND status <> 'Accepted'
                RETURNING donation_id
                """,
                (donation_id,)
            )

            result = cursor.fetchone()

            if result is None:
                cursor.execute(
                    """
                    SELECT status
                    FROM donations
                    WHERE donation_id = %s
                    """,
                    (donation_id,)
                )

                existing = cursor.fetchone()

                if existing is None:
                    raise HTTPException(
                        status_code=404,
                        detail="Donation not found."
                    )

                raise HTTPException(
                    status_code=400,
                    detail="Donation already accepted."
                )

    return {"message": "Donation accepted successfully!"}
