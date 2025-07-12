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
		async function querySupabase(endpoint, body = null, method = "POST") {
			const SUPABASE_URL = "https://yqcfbkrqscagaiecqbbg.supabase.co";
			const SUPABASE_ANON_KEY = env.SUPABASE_ANON_KEY;

			let fullEndpoint = "";
			const normalizedEndpoint = endpoint.replace(/^\/+/, "");

			// Auth routes
			if (normalizedEndpoint === "signup" || normalizedEndpoint === "auth/v1/signup") {
				fullEndpoint = "/auth/v1/signup";
			} else if (normalizedEndpoint === "login" || normalizedEndpoint === "auth/v1/token") {
				fullEndpoint = "/auth/v1/token?grant_type=password";
			} else {
				// All other routes go to Supabase REST API
				fullEndpoint = `/rest/v1/${normalizedEndpoint}`;
			}
			const fullUrl = `${SUPABASE_URL}${fullEndpoint}`;
			const headers = {
				apiKey: SUPABASE_ANON_KEY,
				"Content-Type": "application/json"
			};
			const response = await fetch(fullUrl, {
				method,
				headers,
				...(body && { body: JSON.stringify(body) })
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
					headers: {
						"Content-Type": "application/json",
						"Access-Control-Allow-Origin": "*"
					}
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

		// Fetch Members
		if (url.pathname === "/api/members") {
			try {
				const SUPABASE_URL = "https://yqcfbkrqscagaiecqbbg.supabase.co";
				const SUPABASE_ANON_KEY = env.SUPABASE_ANON_KEY;
				const response = await fetch(`${SUPABASE_URL}/rest/v1/members`, {
					headers: {
						apiKey: SUPABASE_ANON_KEY,
						Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
						"Content-Type": "application/json"
					}
				});
				if (!response.ok) {
					const errorText = await response.text();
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
					headers: {
						"Content-Type": "application/json",
						"Access-Control-Allow-Origin": "*"
					}
				});
			}
		}

		// Fetch Blogs
		if (url.pathname === "/api/blogs") {
			try {
				const SUPABASE_URL = " https://yqcfbkrqscagaiecqbbg.supabase.co";
				const SUPABASE_ANON_KEY = env.SUPABASE_ANON_KEY;
				let endpoint = "/rest/v1/blogs";
				if (url.search) {
					endpoint += url.search;
				} else {
					endpoint += "?select=*";
				}
				const response = await fetch(SUPABASE_URL + endpoint, {
					headers: {
						apiKey: SUPABASE_ANON_KEY,
						Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
						"Content-Type": "application/json"
					}
				});
				if (!response.ok) {
					throw new Error(await response.text());
				}
				const data = await response.json();
				return new Response(JSON.stringify(data), {
					headers: {
						"Content-Type": "application/json",
						"Access-Control-Allow-Origin": "*"
					}
				});
			} catch (e) {
				return new Response(JSON.stringify({ error: "Failed to fetch blog", details: e.message }), {
					status: 500,
					headers: { "Content-Type": "application/json" }
				});
			}
		}

		// Newsletter Signup
		if (url.pathname === "/newsletter" && request.method === "POST") {
			const { email } = await request.json();
			if (!email) {
				return new Response(JSON.stringify({ error: "Email is required" }), {
					status: 400,
					headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" }
				});
			}
			try {
				const SUPABASE_URL = "https://yqcfbkrqscagaiecqbbg.supabase.co";
				const SUPABASE_ANON_KEY = env.SUPABASE_ANON_KEY;
				const response = await fetch(`${SUPABASE_URL}/rest/v1/subscribers`, {
					method: "POST",
					headers: {
						apiKey: SUPABASE_ANON_KEY,
						Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
						"Content-Type": "application/json"
					},
					body: JSON.stringify({
						email,
						subscribed_at: new Date().toISOString()
					})
				});
				if (!response.ok) {
					const errorText = await response.text();
					throw new Error(errorText || "Subscription failed");
				}
				return new Response(JSON.stringify({ success: true, message: "Subscribed successfully!" }), {
					headers: {
						"Content-Type": "application/json",
						"Access-Control-Allow-Origin": "*"
					}
				});
			} catch (e) {
				return new Response(JSON.stringify({ error: "Newsletter signup failed", details: e.message }), {
					status: 500,
					headers: {
						"Content-Type": "application/json",
						"Access-Control-Allow-Origin": "*"
					}
				});
			}
		}

		// Fetch Events
		if (url.pathname === "/api/events") {
			try {
				const SUPABASE_URL = "https://yqcfbkrqscagaiecqbbg.supabase.co";
				const SUPABASE_ANON_KEY = env.SUPABASE_ANON_KEY;
				let endpoint = "/rest/v1/events";
				if (url.search) {
					endpoint += url.search;
				} else {
					endpoint += "?select=*";
				}
				const response = await fetch(`${SUPABASE_URL}${endpoint}`, {
					headers: {
						apiKey: SUPABASE_ANON_KEY,
						Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
						"Content-Type": "application/json"
					}
				});
				if (!response.ok) {
					throw new Error(await response.text());
				}
				const data = await response.json();
				return new Response(JSON.stringify(data), {
					headers: {
						"Content-Type": "application/json",
						"Access-Control-Allow-Origin": "*"
					}
				});
			} catch (e) {
				return new Response(JSON.stringify({ error: "Failed to fetch events", details: e.message }), {
					status: 500,
					headers: {
						"Content-Type": "application/json",
						"Access-Control-Allow-Origin": "*"
					}
				});
			}
		}

		// Fetch Resources
		if (url.pathname === "/api/resources") {
			try {
				const SUPABASE_URL = "https://yqcfbkrqscagaiecqbbg.supabase.co";
				const SUPABASE_ANON_KEY = env.SUPABASE_ANON_KEY;
				let endpoint = "/rest/v1/resources?select=*";
				if (url.search) {
					endpoint += url.search;
				}

				const response = await fetch(`${SUPABASE_URL}${endpoint}`, {
					headers: {
						apiKey: SUPABASE_ANON_KEY,
						Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
						"Content-Type": "application/json"
					}
				});
				if (!response.ok) {
					throw new Error(await response.text());
				}
				const data = await response.json();
				return new Response(JSON.stringify(data), {
					headers: {
						"Content-Type": "application/json",
						"Access-Control-Allow-Origin": "*"
					}
				});
			} catch (e) {
				return new Response(JSON.stringify({ error: "Failed to fetch resources", details: e.message }), {
					status: 500,
					headers: { "Content-Type": "application/json" }
				});
			}
		}

		// Fetch Leaderboard
		if (url.pathname === "/api/leaderboard") {
			try {
				const SUPABASE_URL = "https://yqcfbkrqscagaiecqbbg.supabase.co";
				const SUPABASE_ANON_KEY = env.SUPABASE_ANON_KEY;
				const response = await fetch(`${SUPABASE_URL}/rest/v1/leaderboard?order=score.desc.nullslast`, {
					headers: {
						apiKey: SUPABASE_ANON_KEY,
						Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
						"Content-Type": "application/json"
					}
				});
				if (!response.ok) {
					throw new Error(await response.text());
				}
				const data = await response.json();
				return new Response(JSON.stringify(data), {
					headers: {
						"Content-Type": "application/json",
						"Access-Control-Allow-Origin": "*"
					}
				});
			} catch (e) {
				return new Response(JSON.stringify({ error: "Failed to fetch leaderboard", details: e.message }), {
					status: 500,
					headers: { "Content-Type": "application/json" }
				});
			}
		}

		// Fallback: Not Found
		return new Response("Not Found", {
			status: 404,
			headers: {
				"Access-Control-Allow-Origin": "*"
			}
		});
	}
};