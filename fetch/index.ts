#!/usr/bin/env node

import { config } from "dotenv";
import { x402Client, wrapFetchWithPayment, x402HTTPClient } from "@x402/fetch";
import { registerExactEvmScheme } from "@x402/evm/exact/client";
import { privateKeyToAccount } from "viem/accounts";

config();

const evmPrivateKey = process.env.PRIVATE_KEY as `0x${string}`;
const baseURL = process.env.RESOURCE_SERVER_URL || "http://localhost:4021";
const endpointPath = process.env.ENDPOINT_PATH || "/weather";
const url = `${baseURL}${endpointPath}`;

/**
 * Example demonstrating how to use @x402/fetch to make requests to x402-protected endpoints.
 *
 * This uses the helper registration function from @x402/evm to register
 * all supported networks for both v1 and v2 protocols.
 *
 * Required environment variables:
 * - PRIVATE_KEY: The private key of the EVM signer (format: 0x...)
 * - RESOURCE_SERVER_URL: The PayPerScrape server URL (default: http://localhost:4021)
 * - ENDPOINT_PATH: The API endpoint path (default: /weather)
 */
async function main(): Promise<void> {
	const evmSigner = privateKeyToAccount(evmPrivateKey);

	const client = new x402Client();
	registerExactEvmScheme(client, { signer: evmSigner });

	const fetchWithPayment = wrapFetchWithPayment(fetch, client);

	console.log(`Making request to: ${url}\n`);
	const response = await fetchWithPayment(url, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
		},
		body: JSON.stringify({
			url: "https://news.ycombinator.com/",
		}),
	});
	const body = await response.json();
	console.log("Response body:", body);

	if (response.ok) {
		const paymentResponse = new x402HTTPClient(client).getPaymentSettleResponse((name: string) =>
			response.headers.get(name),
		);
		console.log("\nPayment response:", paymentResponse);
	} else {
		console.log(`\nNo payment settled (response status: ${response.status})`);
	}
}

main().catch(error => {
	console.error(error?.response?.data?.error ?? error);
	process.exit(1);
});

