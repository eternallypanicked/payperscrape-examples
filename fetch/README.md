# PayPerScrape Examples

A Node.js TypeScript project demonstrating how to use PayPerScrape with the x402 protocol.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file with your configuration:
   - `PRIVATE_KEY`: Your Ethereum-compatible private key (format: `0x...`)
   - `RESOURCE_SERVER_URL`: The PayPerScrape server URL (default: `http://localhost:4021`)
   - `ENDPOINT_PATH`: The API endpoint path (default: `/weather`)

## Running

Run the TypeScript file directly:
```bash
npm start
```

Or use:
```bash
npm run dev
```

## Building

Compile TypeScript to JavaScript:
```bash
npm run build
```

## How It Works

This example demonstrates how to:
- Set up x402 client with EVM signer
- Make authenticated POST requests to x402-protected endpoints
- Handle payment settlement responses

The code uses `@x402/fetch` to wrap the standard `fetch` function, automatically handling payment authentication for PayPerScrape endpoints. The `wrapFetchWithPayment` function:
1. Makes the initial request
2. If it receives a 402 Payment Required, handles payment creation
3. Retries the request with payment headers
4. Returns the final response with payment settlement information

