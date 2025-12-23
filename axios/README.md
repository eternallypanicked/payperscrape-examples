# PayPerScrape Examples - Axios

A Node.js TypeScript project demonstrating how to use PayPerScrape with the x402 protocol using axios.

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
- Use axios to make authenticated requests to x402-protected endpoints
- Handle 402 Payment Required responses automatically
- Process payment settlement responses

The code implements a custom `axiosWithPayment` wrapper function that:
1. Makes the initial request
2. If it receives a 402 status, parses payment requirements
3. Creates a payment payload using the x402 client
4. Retries the request with payment headers
5. Returns the final response with payment settlement information

