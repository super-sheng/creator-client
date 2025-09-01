/** @type {import('next').NextConfig} */
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const nextConfig = {
	transpilePackages: ["@workspace/ui"],
	images: {
		domains: [
			"lh3.googleusercontent.com",
			"avatars.githubusercontent.com",
			"res.cloudinary.com",
		],
	},
	webpack: (config) => {
		config.resolve.alias["@react-native-async-storage/async-storage"] =
			path.join(__dirname, "shims", "async-storage.js");
		return config;
	},
};

export default nextConfig;
