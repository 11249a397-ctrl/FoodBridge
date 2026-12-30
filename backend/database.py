
import os
import psycopg
import pandas as pd
from psycopg.rows import dict_row


def get_connection():
    """Connect to the Supabase PostgreSQL database."""

    database_url = os.getenv("DATABASE_URL")

    if not database_url:
        raise RuntimeError("DATABASE_URL environment variable is missing.")

    return psycopg.connect(
        database_url,
        row_factory=dict_row
    )


def fetch_data(query, params=None):
    """Fetch database records and return them as a DataFrame."""

    with get_connection() as conn:
        with conn.cursor() as cursor:
            cursor.execute(query, params)
            records = cursor.fetchall()

    return pd.DataFrame(records)


def execute_query(query, params=None):
    """Execute an INSERT, UPDATE or DELETE query."""

    with get_connection() as conn:
        with conn.cursor() as cursor:
            cursor.execute(query, params)
            result = cursor.fetchone() if cursor.description else None

    return result
