import { type NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
	const searchParams = request.nextUrl.searchParams;
	const videoId = searchParams.get("videoId");

	if (!videoId) {
		return NextResponse.json({ error: "缺少视频 ID" }, { status: 400 });
	}

	try {
		// 方案1: 使用 yt-dlp (需要安装)
		// 注意：这需要在服务器上安装 yt-dlp
		// 在生产环境中，建议使用专门的视频处理服务

		console.log("请求下载视频:", videoId);

		// 检查是否安装了 yt-dlp
		try {
			const { execSync } = require("child_process");

			// 获取视频格式信息
			const formatCommand = `yt-dlp --list-formats "https://www.youtube.com/watch?v=${videoId}"`;
			const formats = execSync(formatCommand, { encoding: "utf8" });

			// 获取最佳质量的视频URL
			const getUrlCommand = `yt-dlp -g --format "best[height<=720]" "https://www.youtube.com/watch?v=${videoId}"`;
			const directUrl = execSync(getUrlCommand, { encoding: "utf8" }).trim();

			return NextResponse.json({
				success: true,
				videoId,
				downloadUrl: directUrl,
				method: "yt-dlp",
				quality: "720p或最佳可用质量",
				note: "这是一个临时的直链，可能会过期",
			});
		} catch (ytDlpError) {
			console.warn("yt-dlp 不可用:", ytDlpError);

			// 方案2: 使用第三方API服务（示例）
			// 注意：实际使用时需要替换为真实的服务
			const thirdPartyResponse = await fetch(
				`https://api.example-video-service.com/download?url=https://www.youtube.com/watch?v=${videoId}`,
				{
					headers: {
						Authorization: `Bearer ${process.env.VIDEO_SERVICE_API_KEY || ""}`,
					},
				},
			);

			if (thirdPartyResponse.ok) {
				const data = await thirdPartyResponse.json();
				return NextResponse.json({
					success: true,
					videoId,
					downloadUrl: data.downloadUrl,
					method: "third-party-api",
					quality: data.quality || "unknown",
				});
			}

			// 方案3: 返回YouTube embed URL和指导信息
			return NextResponse.json({
				success: false,
				videoId,
				message: "无法直接下载视频文件",
				alternatives: [
					{
						method: "手动下载",
						description: "使用浏览器插件或第三方工具下载视频",
						tools: ["4K Video Downloader", "yt-dlp", "youtube-dl"],
					},
					{
						method: "IPFS上传",
						description: "先下载视频到本地，然后上传到IPFS",
						steps: [
							"1. 使用合法工具下载视频（确保有权限）",
							"2. 将视频文件上传到IPFS",
							"3. 使用IPFS哈希注册到Story Protocol",
						],
					},
					{
						method: "引用模式",
						description: "不下载视频文件，而是引用YouTube链接",
						note: "在Story Protocol中注册YouTube链接作为IP资产元数据",
					},
				],
				embedUrl: `https://www.youtube.com/embed/${videoId}`,
				originalUrl: `https://www.youtube.com/watch?v=${videoId}`,
				legalNotice:
					"请确保您有权下载和使用该视频内容，遵守版权法和YouTube服务条款",
			});
		}
	} catch (error) {
		console.error("视频下载处理错误:", error);

		return NextResponse.json(
			{
				success: false,
				error: "处理视频下载请求时发生错误",
				videoId,
				suggestions: [
					"使用专业的视频下载工具",
					"确保视频是公开可访问的",
					"检查网络连接",
					"考虑使用IPFS存储自己的视频内容",
				],
				ipfsOption: {
					description: "Story Protocol 推荐使用 IPFS 存储内容",
					benefits: [
						"去中心化存储",
						"内容寻址",
						"永久可用性",
						"与区块链生态兼容",
					],
					services: [
						"Pinata (https://pinata.cloud)",
						"Infura IPFS (https://infura.io/product/ipfs)",
						"Web3.Storage (https://web3.storage)",
					],
				},
			},
			{ status: 500 },
		);
	}
}
