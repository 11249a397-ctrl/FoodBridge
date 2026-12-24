
import pandas as pd
import numpy as np

# File locations
DONATIONS_FILE = "data/donations.csv"


def load_donations():
    """Load donation records from CSV."""
    df = pd.read_csv(DONATIONS_FILE)
    return df


def clean_donations(df):
    """Clean and validate donation data."""

    # Remove duplicate records
    df = df.drop_duplicates(subset=["donation_id"])

    # Convert numeric columns
    df["quantity_kg"] = pd.to_numeric(
        df["quantity_kg"], errors="coerce"
    )

    df["expiry_hours"] = pd.to_numeric(
        df["expiry_hours"], errors="coerce"
    )

    # Remove invalid records
    df = df.dropna(
        subset=["quantity_kg", "expiry_hours"]
    )

    df = df[
        (df["quantity_kg"] > 0) &
        (df["expiry_hours"] > 0)
    ]

    return df


def calculate_urgency(df):
    """Calculate urgency score using NumPy."""

    expiry = df["expiry_hours"].to_numpy()

    # Lower expiry means higher urgency
    df["urgency_score"] = np.clip(
        100 - (expiry * 5), 0, 100
    )

    return df


def process_donations():
    """Run the complete data pipeline."""

    df = load_donations()

    df = clean_donations(df)

    df = calculate_urgency(df)

    return df


def get_analytics():
    """Generate dashboard analytics."""

    df = process_donations()

    return {
        "total_donations": int(len(df)),
        "total_food_kg": float(df["quantity_kg"].sum()),
        "pending_donations": int(
            (df["status"] == "Pending").sum()
        ),
        "accepted_donations": int(
            (df["status"] == "Accepted").sum()
        ),
        "average_urgency": float(
            df["urgency_score"].mean()
        )
    }
