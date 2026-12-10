import Fastify from "fastify";
import type { FastifyRequest } from "fastify";
import fastifyStatic from "@fastify/static";
import cors from "@fastify/cors";
import { randomBytes } from "crypto";
import path from "path";
import { cwd } from "process";
import { exec } from "child_process";
import { FS_TOKEN_HEADER, registerBrowserFileService } from "./fs-routes";

const WRITE_BODY_LIMIT = 10 * 1024 * 1024 * 1024;
const LOOPBACK_HOSTS = new Set(["localhost", "127.0.0.1", "::1", "[::1]"]);

function isLoopbackHostHeader(hostHeader: string | undefined): boolean {
	if (!hostHeader) {
		return false;
	}
	try {
		const url = new URL(`http://${hostHeader}`);
		return LOOPBACK_HOSTS.has(url.hostname.toLowerCase());
	} catch {
		return false;
	}
}

function isAllowedLoopbackOrigin(origin: string): boolean {
	try {
		const url = new URL(origin);
		if (url.origin !== origin || (url.protocol !== "http:" && url.protocol !== "https:")) {
			return false;
		}
		return LOOPBACK_HOSTS.has(url.hostname.toLowerCase());
	} catch {
		return false;
	}
}

function isFileServiceRequest(request: FastifyRequest): boolean {
	// Preflights use the CORS plugin's wildcard route.
	return request.routeOptions.url?.startsWith("/fs/") || request.url.startsWith("/fs/");
}

function allowsFileServiceRequest(request: FastifyRequest, expectedToken: string): boolean {
	if (!isLoopbackHostHeader(request.headers.host)) {
		return false;
	}
	if (request.headers["sec-fetch-site"] === "cross-site") {
		return false;
	}
	const { origin } = request.headers;
	if (origin !== undefined && !isAllowedLoopbackOrigin(origin)) {
		return false;
	}
	if (request.method === "OPTIONS") {
		const requestedHeaders = request.headers["access-control-request-headers"];
		const headerText = Array.isArray(requestedHeaders) ? requestedHeaders.join(",") : (requestedHeaders ?? "");
		return origin !== undefined && headerText.toLowerCase().includes(FS_TOKEN_HEADER);
	}
	return request.headers[FS_TOKEN_HEADER] === expectedToken;
}

export const defaultConfig = {
	port: 8089,
	debug: false,
	dirname: cwd(),
};

export default function createApp(config: Partial<typeof defaultConfig> = {}) {
	const cfg = { ...defaultConfig, ...config };
	cfg.dirname = path.resolve(cfg.dirname);
	if (cfg.debug) console.log(cfg);
	const accessToken = randomBytes(32).toString("hex");
	const app = Fastify({
		logger: cfg.debug,
	});

	// Reject untrusted Host headers (DNS rebinding) and unauthorized /fs/* access before CORS or route handlers run.
	app.addHook("onRequest", async (request, reply) => {
		if (!isLoopbackHostHeader(request.headers.host)) {
			return reply.code(403).send({ success: false, code: "PERMISSION_DENIED", errorMsg: "Untrusted request host" });
		}
		if (isFileServiceRequest(request)) {
			reply.header("Vary", "Host, Origin, Sec-Fetch-Site");
			if (!allowsFileServiceRequest(request, accessToken)) {
				return reply.code(403).send({ success: false, code: "PERMISSION_DENIED", errorMsg: "File service request is not authorized" });
			}
		}
	});

	app.register(cors, {
		delegator: async () => ({
			origin: (origin, callback) => {
				callback(null, origin !== undefined && isAllowedLoopbackOrigin(origin));
			},
			methods: ["GET", "POST", "OPTIONS"],
			allowedHeaders: ["Content-Type", FS_TOKEN_HEADER],
		}),
	});

	app.register(fastifyStatic, {
		root: cfg.dirname,
		prefix: "/",
		dotfiles: "allow",
		maxAge: 0,
	});

	// index.html
	app.get("/", async (req, reply) => reply.redirect("/index.html"));

	registerBrowserFileService(app, cfg.dirname, WRITE_BODY_LIMIT, accessToken);

	app.setNotFoundHandler((req, reply) => {
		reply.code(404).send("Sorry can't find that!");
	});

	app.setErrorHandler((err, _req, reply) => reply.send({ success: false, code: 400, errorMsg: String(err) }));

	const callback = (error: Error | null) => {
		if (error) {
			console.error(error);
			process.exitCode = 1;
			return;
		}
		console.log(`Server listening on port ${cfg.port}`);
		if (!cfg.debug) exec(`start http://localhost:${cfg.port}/`);
	};

	app.listen({ host: "127.0.0.1", port: cfg.port }, callback);

	return app;
}
