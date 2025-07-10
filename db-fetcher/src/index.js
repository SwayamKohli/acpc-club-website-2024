export default {
	async fetch(request, env) {
		const url = new URL(request.url);

		// CORS Preflight Handler
		if (request.method === "OPTIONS") {
			return new Response(null, {
				headers: {
					"Access-Control-Allow-Origin": "*",
					"Access-Control-Allow-Methods": "GET, POST, OPTIONS",
					"Access-Control-Allow-Headers": "Content-Type, Authorization",
					"Access-Control-Max-Age": "86400"
				}
			});
		}

		// Helper Function to Call Supabase Securely
		async function querySupabase(endpoint, body = null, method = "GET") {
			const SUPABASE_URL = "https://yqcfbkrqscagaiecqbbg.supabase.co";
			const SUPABASE_ANON_KEY = env.SUPABASE_ANON_KEY;

			const headers = {
				apiKey: SUPABASE_ANON_KEY,
				"Content-Type": "application/json"
			};

			let authEndpoint;
			if (endpoint === "/login") {
				authEndpoint = "/auth/v1/token?grant_type=password";
			} else if (endpoint === "/signup") {
				authEndpoint = "/auth/v1/signup";
			} else {
				authEndpoint = `/auth/v1${endpoint}`;
			}

			const fullUrl = `${SUPABASE_URL}${authEndpoint}`;

			const response = await fetch(fullUrl, {
				method,
				headers,
				body: body ? JSON.stringify(body) : null
			});

			if (!response.ok) {
				const errorText = await response.text();
				console.error("Supabase raw error:", errorText);
				throw new Error(errorText || `Supabase returned ${response.status}`);
			}

			return await response.json();
		}

		// Handle /auth routes
		if (url.pathname.startsWith("/auth")) {
			const endpoint = url.pathname.replace("/auth", "");
			let body = null;

			try {
				body = await request.json();
			} catch (e) {
				return new Response(JSON.stringify({ error: "Invalid JSON" }), {
					status: 400,
					headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" }
				});
			}

			try {
				const result = await querySupabase(endpoint, body, request.method);
				return new Response(JSON.stringify(result), {
					headers: {
						"Content-Type": "application/json",
						"Access-Control-Allow-Origin": "*"
					}
				});
			} catch (e) {
				console.error("Worker Auth Error:", e.message);
				return new Response(JSON.stringify({ error: "Authentication failed", details: e.message }), {
					status: 500,
					headers: {
						"Content-Type": "application/json",
						"Access-Control-Allow-Origin": "*"
					}
				});
			}
		}
		// Fetch ACPC members data
		if (url.pathname === "/api/members") {
			try {
				const SUPABASE_URL = "https://yqcfbkrqscagaiecqbbg.supabase.co";
				const SUPABASE_ANON_KEY = env.SUPABASE_ANON_KEY;
				const supabaseEndpoint = `${SUPABASE_URL}/rest/v1/members`;

				const response = await fetch(supabaseEndpoint, {
					method: "GET",
					headers: {
						apiKey: SUPABASE_ANON_KEY,
						Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
						"Content-Type": "application/json"
					}
				});

				if (!response.ok) {
					const errorText = await response.text();
					console.error("Supabase Response Not OK:", response.status, errorText);
					throw new Error(`Supabase returned ${response.status}: ${errorText}`);
				}

				const members = await response.json();

				return new Response(JSON.stringify(members), {
					headers: {
						"Content-Type": "application/json",
						"Access-Control-Allow-Origin": "*"
					}
				});
			} catch (e) {
				console.error("Worker Error:", e.message);
				return new Response(JSON.stringify({ error: "Failed to fetch members", details: e.message }), {
					status: 500,
					headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" }
				});
			}
		}

		// Handle /api routes
		if (url.pathname.startsWith("/api")) {
			const token = request.headers.get("Authorization")?.replace("Bearer ", "") || "";
			const supabaseHeaders = {
				apiKey: env.SUPABASE_ANON_KEY,
				Authorization: `Bearer ${token || env.SUPABASE_ANON_KEY}`
			};

			const supabaseUrl = `${url.pathname.replace("/api", "/rest/v1")}${url.search}`;
			const supabaseResponse = await fetch(`https://yqcfbkrqscagaiecqbbg.supabase.co${supabaseUrl}`, {
				method: request.method,
				headers: {
					...supabaseHeaders,
					"Content-Type": "application/json"
				},
				body: request.body
			});

			return new Response(await supabaseResponse.text(), {
				headers: {
					"Content-Type": "application/json",
					"Access-Control-Allow-Origin": "*"
				}
			});
		}

		return new Response("Not Found", {
			status: 404,
			headers: {
				"Access-Control-Allow-Origin": "*"
			}
		});
	}
};