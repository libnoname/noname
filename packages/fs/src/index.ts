import Fastify from "fastify";
import type { FastifyRequest } from "fastify";
import fastifyStatic from "@fastify/static";
import cors from "@fastify/cors";
import path from "path";
import { cwd } from "process";
import { exec } from "child_process";
import { registerBrowserFileService } from "./fs-routes";

const WRITE_BODY_LIMIT = 10 * 1024 * 1024 * 1024;
const LOOPBACK_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

function isFileServiceRequest(request: FastifyRequest): boolean {
	// Preflights use the CORS plugin's wildcard route.
	return request.routeOptions.url?.startsWith("/fs/") || request.url.startsWith("/fs/");
}

function allowsFileServiceOrigin(request: FastifyRequest): boolean {
	if (request.headers["sec-fetch-site"] === "cross-site") {
		return false;
	}
	const { origin } = request.headers;
	if (origin === undefined) {
		return true;
	}
	try {
		const url = new URL(origin);
		if (url.origin !== origin || (url.protocol !== "http:" && url.protocol !== "https:")) {
			return false;
		}
		return LOOPBACK_HOSTS.has(url.hostname) || url.origin === new URL(`${request.protocol}://${request.host}`).origin;
	} catch {
		return false;
	}
}

export const defaultConfig = {
	server: false,
	port: 8089,
	debug: false,
	dirname: cwd(),
};

export default function createApp(config: Partial<typeof defaultConfig> = {}) {
	const cfg = { ...defaultConfig, ...config };
	cfg.dirname = path.resolve(cfg.dirname);
	if (cfg.debug) console.log(cfg);
	const app = Fastify({
		logger: cfg.debug,
	});

	// Reject before CORS can answer a preflight and before actual requests can reach the handlers.
	app.addHook("onRequest", async (request, reply) => {
		if (isFileServiceRequest(request)) {
			reply.header("Vary", "Origin, Sec-Fetch-Site");
			if (!allowsFileServiceOrigin(request)) {
				return reply.code(403).send({ success: false, code: "PERMISSION_DENIED", errorMsg: "File service request origin is not allowed" });
			}
		}
	});

	app.register(cors, {
		delegator: async (request: FastifyRequest) => ({
			origin: isFileServiceRequest(request) ? true : "*",
			methods: ["GET", "POST", "OPTIONS"],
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

	registerBrowserFileService(app, cfg.dirname, WRITE_BODY_LIMIT);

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
		if (!cfg.server && !cfg.debug) exec(`start http://localhost:${cfg.port}/`);
	};

	// if (config.https) {
	// 	const SSLOptions = {
	// 		key: fs.readFileSync(path.join(config.dirname, "localhost.decrypted.key")),
	// 		cert: fs.readFileSync(path.join(config.dirname, "localhost.crt")),
	// 	};
	// 	const httpsServer = https.createServer(SSLOptions, app);
	// 	// 会提示NET::ERR_CERT_AUTHORITY_INVALID
	// 	// 但浏览器还是可以访问的
	// 	// todo: 解决sw注册问题
	// 	httpsServer.listen(config.port, callback);
	// } else {
	// 	app.listen(config.port, callback);
	// }
	app.listen({ port: cfg.port }, callback);

	return app;
}
