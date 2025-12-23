# PayPerScrape Examples - Python

A Python example demonstrating how to use PayPerScrape with the x402 payment protocol.

## Setup

1. Install dependencies:
```bash
pip install -r requirements.txt
```

2. Create a `.env` file with your configuration:
   - `PRIVATE_KEY`: Your Ethereum-compatible private key (format: `0x...`)
   - `RESOURCE_SERVER_URL`: The PayPerScrape server URL (default: `http://localhost:3000`)
   - `ENDPOINT_PATH`: The API endpoint path (default: `/api/scrape`)

## Running

Run the Python script:
```bash
python index.py
```

Or make it executable and run directly:
```bash
chmod +x index.py
./index.py
```

## How It Works

This example demonstrates how to:
- Set up x402 client with an Ethereum account
- Make authenticated POST requests to x402-protected endpoints
- Handle payment settlement automatically
- Process scraping responses

The `x402HttpxClient` automatically:
1. Makes the initial request
2. If it receives a 402 Payment Required, handles payment creation
3. Retries the request with payment headers
4. Returns the final response with payment receipt information

