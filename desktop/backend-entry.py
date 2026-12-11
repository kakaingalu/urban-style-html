"""PyInstaller entry point for the local Urban Style FastAPI service."""
import argparse
import sys

import uvicorn
from sqlalchemy import text

from app.db import engine
from app.main import app


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--port", type=int, required=True)
    args = parser.parse_args()

    # Confirm the shared Neon connection before showing the POS as ready.
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))
    except Exception:
        print(
            "Could not connect to the configured database. Check the Neon DATABASE_URL and internet connection.",
            file=sys.stderr,
        )
        raise SystemExit(2)

    uvicorn.run(
        app,
        host="127.0.0.1",
        port=args.port,
        log_level="warning",
        access_log=False,
    )


if __name__ == "__main__":
    main()
