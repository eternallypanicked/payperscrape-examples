#!/usr/bin/env node

import { config } from "dotenv";
import { x402Client, x402HTTPClient } from "@x402/fetch";
import { registerExactEvmScheme } from "@x402/evm/exact/client";
import { privateKeyToAccount } from "viem/accounts";
import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from "axios";

config();

const evmPrivateKey = process.env.PRIVATE_KEY as `0x${string}`;
const baseURL = process.env.RESOURCE_SERVER_URL || "http://localhost:4021";
const endpointPath = process.env.ENDPOINT_PATH || "/weather";
const url = `${baseURL}${endpointPath}`;

/**
 * Wraps axios request methods with x402 payment protocol support
 * Handles 402 Payment Required responses by creating payment and retrying
 */
async function axiosWithPayment<T = any>(
	axiosInstance: AxiosInstance,
	config: AxiosRequestConfig,
	client: x402Client
): Promise<AxiosResponse<T>> {
	const httpClient = new x402HTTPClient(client);
	
	try {
		// Make initial request
		const response = await axiosInstance.request<T>(config);
		return response;
	} catch (error) {
		// Check if it's a 402 Payment Required response
		if (axios.isAxiosError(error) && error.response?.status === 402) {
			const response = error.response;
			
			// Get payment requirements from 402 response
			const getHeader = (name: string) => {
				const header = response.headers[name.toLowerCase()] || response.headers[name];
				return typeof header === 'string' ? header : Array.isArray(header) ? header[0] : undefined;
			};
			
			let paymentRequired;
			try {
				const body = response.data;
				paymentRequired = httpClient.getPaymentRequiredResponse(getHeader, body);
			} catch (parseError) {
				throw new Error(
					`Failed to parse payment requirements: ${parseError instanceof Error ? parseError.message : "Unknown error"}`
				);
			}
			
			// Create payment payload
			let paymentPayload;
			try {
				paymentPayload = await client.createPaymentPayload(paymentRequired);
			} catch (createError) {
				throw new Error(
					`Failed to create payment payload: ${createError instanceof Error ? createError.message : "Unknown error"}`
				);
			}
			
			// Encode payment signature headers
			const paymentHeaders = httpClient.encodePaymentSignatureHeader(paymentPayload);
			
			// Retry request with payment headers
			const retryConfig: AxiosRequestConfig = {
				...config,
				headers: {
					...config.headers,
					...paymentHeaders,
					"Access-Control-Expose-Headers": "PAYMENT-RESPONSE,X-PAYMENT-RESPONSE",
				},
			};
			
			return await axiosInstance.request<T>(retryConfig);
		}
		
		// Re-throw if not a 402 error
		throw error;
	}
}

/**
 * Example demonstrating how to use axios with @x402/fetch to make requests to x402-protected endpoints.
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

	const axiosInstance = axios.create();

	console.log(`Making request to: ${url}\n`);
	
	try {
		const response = await axiosWithPayment(axiosInstance, {
			method: "POST",
			url: url,
			data: {
				url: "https://news.ycombinator.com/",
			},
		}, client);
		
		console.log("Response body:", response.data);

		if (response.status >= 200 && response.status < 300) {
			const httpClient = new x402HTTPClient(client);
			const getHeader = (name: string) => {
				const header = response.headers[name.toLowerCase()] || response.headers[name];
				return typeof header === 'string' ? header : Array.isArray(header) ? header[0] : undefined;
			};
			const paymentResponse = httpClient.getPaymentSettleResponse(getHeader);
			console.log("\nPayment response:", paymentResponse);
		} else {
			console.log(`\nNo payment settled (response status: ${response.status})`);
		}
	} catch (error) {
		if (axios.isAxiosError(error) && error.response) {
			console.log("Response body:", error.response.data);
			console.log(`\nNo payment settled (response status: ${error.response.status})`);
		} else {
			throw error;
		}
	}
}

main().catch(error => {
	console.error(error?.response?.data?.error ?? error);
	process.exit(1);
});

