/**
 * Welcome to Cloudflare Workers! This is your first worker.
 *
 * - Run `npm run dev` in your terminal to start a development server
 * - Open a browser tab at http://localhost:8787/ to see your worker in action
 * - Run `npm run deploy` to publish your worker
 *
 * Learn more at https://developers.cloudflare.com/workers/
 */

export default {
	async fetch(request, env) {
		const url = new URL(request.url);

		// Helper function to call Supabase securely
		async function querySupabase(endpoint) {
			const SUPABASE_URL = "https://yqcfbkrqscagaiecqbbg.supabase.co";
			const SUPABASE_ANON_KEY = env.SUPABASE_ANON_KEY;

			const supabaseEndpoint = `${SUPABASE_URL}/rest/v1${endpoint}`;

			console.log("Fetching from:", supabaseEndpoint); // Log Supabase URL
			console.log("Headers:", {
				apiKey: SUPABASE_ANON_KEY ? "REDACTED" : "MISSING",
				Authorization: SUPABASE_ANON_KEY ? "Bearer REDACTED" : "MISSING"
			});

			const response = await fetch(supabaseEndpoint, {
				headers: {
					apiKey: SUPABASE_ANON_KEY,
					Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
					"Content-Type": "application/json"
				}
			});

			if (!response.ok) {
				const text = await response.text();
				console.error("Supabase Response Not OK:", response.status, text);
				throw new Error(`Supabase returned ${response.status}: ${text}`);
			}

			return await response.json();
		}

		// API Routes
		if (url.pathname === "/api/events") {
			try {
				const events = await querySupabase("/events");
				return new Response(JSON.stringify(events), {
					headers: {
						"Content-Type": "application/json",
						"Access-Control-Allow-Origin": "*"
					}
				});
			} catch (e) {
				console.error("Worker Error:", e.message);
				return new Response(JSON.stringify({ error: "Failed to fetch events", details: e.message }), {
					status: 500,
					headers: { "Content-Type": "application/json" }
				});
			}
		}

		if (url.pathname === "/api/resources") {
			try {
				const resources = await querySupabase("/resources");
				return new Response(JSON.stringify(resources), {
					headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" }
				});
			} catch (e) {
				return new Response(JSON.stringify({ error: "Failed to fetch resources" }), {
					status: 500,
					headers: { "Content-Type": "application/json" }
				});
			}
		}

		if (url.pathname === "/api/leaderboard") {
			try {
				const leaderboard = await querySupabase("/leaderboard?select=*,users(*)");
				return new Response(JSON.stringify(leaderboard), {
					headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" }
				});
			} catch (e) {
				return new Response(JSON.stringify({ error: "Failed to fetch leaderboard" }), {
					status: 500,
					headers: { "Content-Type": "application/json" }
				});
			}
		}

		return new Response("Not Found", { status: 404 });
	}
};