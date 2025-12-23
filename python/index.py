#!/usr/bin/env python
"""
PayPerScrape example using x402 payment protocol.

This example demonstrates how to use x402.clients.httpx to make
paid requests to PayPerScrape endpoints.

Required environment variables:
    - PRIVATE_KEY: Ethereum private key for signing payments
    - RESOURCE_SERVER_URL: PayPerScrape server URL (default: http://localhost:3000)
    - ENDPOINT_PATH: API endpoint path (default: /api/scrape)
"""

import asyncio
import json
import os
from dotenv import load_dotenv
from eth_account import Account
from x402.clients.httpx import x402HttpxClient

load_dotenv()

# Configuration
PRIVATE_KEY = os.getenv("PRIVATE_KEY")
BASE_URL = os.getenv("RESOURCE_SERVER_URL", "http://localhost:3000")
ENDPOINT_PATH = os.getenv("ENDPOINT_PATH", "/api/scrape")
URL = f"{BASE_URL}{ENDPOINT_PATH}"


async def main():
    """Main function to demonstrate PayPerScrape with x402 payment."""
    if not PRIVATE_KEY:
        raise RuntimeError(
            "PRIVATE_KEY not set in environment variables. "
            "Please set it before running this script."
        )

    # Load account from private key
    account = Account.from_key(PRIVATE_KEY)

    print(f"Making request to: {URL}\n")

    # Create x402 client that automatically handles payment
    async with x402HttpxClient(account=account, base_url=BASE_URL) as client:
        try:
            # Make POST request with URL to scrape
            response = await client.post(
                ENDPOINT_PATH,
                json={"url": "https://news.ycombinator.com/"},
                timeout=90.0,
            )

            # Parse response
            try:
                data = response.json()
            except Exception:
                data = {"_raw_text": response.text}

            print("Response body:", json.dumps(data, indent=2, ensure_ascii=False))

            # Check payment receipt
            if response.status_code >= 200 and response.status_code < 300:
                payment_receipt = response.headers.get("x-payment-response")
                if payment_receipt:
                    print(f"\nPayment receipt: {payment_receipt}")
                else:
                    print("\nNo payment receipt found in response headers")
            else:
                print(f"\nRequest failed with status: {response.status_code}")

        except Exception as e:
            print(f"Error making request: {e}")
            raise


if __name__ == "__main__":
    asyncio.run(main())

