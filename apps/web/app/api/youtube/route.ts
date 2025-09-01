import { type NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
	const searchParams = request.nextUrl.searchParams;
	const videoId = searchParams.get("videoId");

	if (!videoId) {
		return NextResponse.json({ error: "缺少视频 ID" }, { status: 400 });
	}

	const apiKey = process.env.YOUTUBE_API_KEY;
	if (!apiKey) {
		return NextResponse.json(
			{ error: "YouTube API 密钥未配置" },
			{ status: 500 },
		);
	}

	try {
		const url = `https://www.googleapis.com/youtube/v3/videos?id=${videoId}&part=snippet,statistics,contentDetails&key=${apiKey}`;

		const response = await fetch(url);
		if (!response.ok) {
			throw new Error("YouTube API 请求失败");
		}

		const data = await response.json();

		if (!data.items || data.items.length === 0) {
			return NextResponse.json({ error: "视频未找到" }, { status: 404 });
		}

		const video = data.items[0];
		const snippet = video.snippet;
		const statistics = video.statistics;

		// 格式化数字
		const formatCount = (count: string) => {
			const num = parseInt(count);
			if (num >= 1000000) {
				return (num / 1000000).toFixed(1) + "M";
			} else if (num >= 1000) {
				return (num / 1000).toFixed(1) + "K";
			}
			return num.toString();
		};

		// 显示YouTube API返回的完整数据结构（用于调试）
		console.log('YouTube API 完整响应:', JSON.stringify(data, null, 2));
		console.log('可用的缩略图:', snippet.thumbnails);

		const videoData = {
			id: videoId,
			title: snippet.title,
			thumbnail: snippet.thumbnails.high?.url || snippet.thumbnails.default.url,
			views: formatCount(statistics.viewCount || "0"),
			likes: formatCount(statistics.likeCount || "0"),
			comments: formatCount(statistics.commentCount || "0"),
			description: snippet.description,
			publishedAt: snippet.publishedAt,
			channelTitle: snippet.channelTitle,
			// 添加更多YouTube提供的元数据
			duration: video.contentDetails?.duration,
			definition: video.contentDetails?.definition,
			category: snippet.categoryId,
			defaultLanguage: snippet.defaultLanguage,
			tags: snippet.tags || [],
			// YouTube提供的所有缩略图尺寸
			thumbnails: {
				default: snippet.thumbnails.default,
				medium: snippet.thumbnails.medium,
				high: snippet.thumbnails.high,
				standard: snippet.thumbnails.standard,
				maxres: snippet.thumbnails.maxres,
			},
			// 重要：YouTube API 不提供视频文件URL
			videoFileUrl: null,
			downloadUrl: null,
			streamUrl: null,
			// 只提供嵌入URL和观看URL
			embedUrl: `https://www.youtube.com/embed/${videoId}`,
			watchUrl: `https://www.youtube.com/watch?v=${videoId}`,
			// API限制说明
			apiLimitations: {
				noDirectDownload: true,
				reasonsForNoDownload: [
					"版权保护",
					"YouTube服务条款限制", 
					"商业模式保护",
					"防止批量下载"
				],
				alternatives: [
					"使用YouTube嵌入播放器",
					"引用YouTube链接作为IP资产元数据",
					"使用第三方工具（需确保合法性）"
				]
			}
		};

		return NextResponse.json(videoData);
	} catch (error) {
		console.error("YouTube API 错误:", error);
		return NextResponse.json({ error: "获取视频信息失败" }, { status: 500 });
	}
}
