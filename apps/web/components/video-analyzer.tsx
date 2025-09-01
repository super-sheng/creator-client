"use client";

import { Button } from "@workspace/ui/components/button";
import {
	Card,
	CardContent,
	CardHeader,
	CardTitle,
} from "@workspace/ui/components/card";
import { Input } from "@workspace/ui/components/input";
import {
	Download,
	Eye,
	Loader2,
	MessageCircle,
	Play,
	ThumbsUp,
	Upload,
	Wallet,
} from "lucide-react";
import { useState } from "react";
import { useStoryProtocol } from "@/hooks/use-story-protocol";

interface VideoData {
	id: string;
	title: string;
	thumbnail: string;
	views: string;
	likes: string;
	comments: string;
	description: string;
	publishedAt: string;
	channelTitle: string;
	// YouTube API 扩展数据
	duration?: string;
	definition?: string;
	embedUrl?: string;
	watchUrl?: string;
	tags?: string[];
	apiLimitations?: {
		noDirectDownload: boolean;
		reasonsForNoDownload: string[];
		alternatives: string[];
	};
}

export default function VideoAnalyzer() {
	const [url, setUrl] = useState("");
	const [loading, setLoading] = useState(false);
	const [videoData, setVideoData] = useState<VideoData | null>(null);
	const [error, setError] = useState("");
	const [registrationResult, setRegistrationResult] = useState<any>(null);
	const [downloadUrl, setDownloadUrl] = useState<string>("");
	const [uploadProgress, setUploadProgress] = useState<number>(0);
	const [ipfsData, setIpfsData] = useState<any>(null);

	// Story Protocol hook
	const {
		registerToStoryProtocol,
		loading: storyLoading,
		error: storyError,
		walletAddress,
		isConnected,
	} = useStoryProtocol();

	const extractVideoId = (url: string): string | null => {
		const patterns = [
			/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
			/youtube\.com\/watch\?.*v=([^&\n?#]+)/,
		];

		for (const pattern of patterns) {
			const match = url.match(pattern);
			if (match?.[1]) return match[1];
		}
		return null;
	};

	const handleAnalyze = async () => {
		if (!url.trim()) {
			setError("请输入视频链接");
			return;
		}

		const videoId = extractVideoId(url);
		if (!videoId) {
			setError("请输入有效的 YouTube 视频链接");
			return;
		}

		setLoading(true);
		setError("");
		setVideoData(null);
		setDownloadUrl("");

		try {
			const response = await fetch(`/api/youtube?videoId=${videoId}`);
			if (!response.ok) {
				throw new Error("获取视频信息失败");
			}

			const data = await response.json();
			setVideoData(data);

			// 获取视频下载链接
			await fetchDownloadUrl(videoId);
		} catch (err) {
			setError(err instanceof Error ? err.message : "发生未知错误");
		} finally {
			setLoading(false);
		}
	};

	const fetchDownloadUrl = async (videoId: string) => {
		try {
			const response = await fetch(`/api/youtube/download?videoId=${videoId}`);
			if (response.ok) {
				const data = await response.json();
				setDownloadUrl(data.downloadUrl || "");
			}
		} catch (err) {
			console.warn("获取下载链接失败:", err);
		}
	};

	const handleRegisterToStory = async () => {
		if (!videoData) return;

		try {
			const result = await registerToStoryProtocol(videoData);
			setRegistrationResult(result);
		} catch (err) {
			console.error("注册失败:", err);
		}
	};

	const handleFileUpload = async (
		event: React.ChangeEvent<HTMLInputElement>,
	) => {
		const file = event.target.files?.[0];
		if (!file) return;

		// 检查文件类型
		if (!file.type.startsWith("video/")) {
			setError("请选择视频文件");
			return;
		}

		// 检查文件大小 (100MB limit)
		const maxSize = 100 * 1024 * 1024;
		if (file.size > maxSize) {
			setError("文件太大，请选择小于100MB的文件");
			return;
		}

		setError("");
		setUploadProgress(0);
		setIpfsData(null);

		try {
			const formData = new FormData();
			formData.append("file", file);
			formData.append(
				"metadata",
				JSON.stringify({
					filename: file.name,
					size: file.size,
					type: file.type,
					uploadedAt: new Date().toISOString(),
				}),
			);

			const response = await fetch("/api/ipfs/upload", {
				method: "POST",
				body: formData,
			});

			const result = await response.json();

			if (result.success) {
				setIpfsData(result);
				setUploadProgress(100);

				// 创建一个模拟的 videoData 对象用于 Story Protocol 注册
				const mockVideoData: VideoData = {
					id: result.ipfsHash,
					title: file.name.replace(/\.[^/.]+$/, ""), // 移除文件扩展名
					thumbnail: "", // IPFS上传的视频没有缩略图
					views: "0",
					likes: "0",
					comments: "0",
					description: `用户上传的视频文件: ${file.name}`,
					publishedAt: new Date().toISOString(),
					channelTitle: walletAddress?.slice(0, 8) + "..." || "Unknown User",
				};
				setVideoData(mockVideoData);
			} else {
				setError(result.error || "上传失败");
			}
		} catch (err) {
			setError(err instanceof Error ? err.message : "上传时发生错误");
		}
	};

	return (
		<div className="max-w-4xl mx-auto p-6 space-y-6">
			<Card>
				<CardHeader>
					<CardTitle>视频 IP 资产注册</CardTitle>
				</CardHeader>
				<CardContent className="space-y-6">
					{/* YouTube 视频分析 */}
					<div className="space-y-4">
						<h3 className="text-lg font-medium">从 YouTube 导入</h3>
						<div className="flex space-x-2">
							<Input
								type="url"
								placeholder="输入 YouTube 视频链接..."
								value={url}
								onChange={(e) => setUrl(e.target.value)}
								className="flex-1"
							/>
							<Button onClick={handleAnalyze} disabled={loading}>
								{loading ? (
									<Loader2 className="w-4 h-4 animate-spin" />
								) : (
									"分析"
								)}
							</Button>
						</div>
					</div>

					{/* 分隔线 */}
					<div className="flex items-center">
						<div className="flex-1 border-t border-gray-300"></div>
						<span className="px-3 text-gray-500 text-sm">或</span>
						<div className="flex-1 border-t border-gray-300"></div>
					</div>

					{/* 文件上传 */}
					<div className="space-y-4">
						<h3 className="text-lg font-medium">上传本地视频</h3>
						<div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
							<div className="text-center">
								<Upload className="mx-auto h-12 w-12 text-gray-400" />
								<div className="mt-4">
									<label htmlFor="video-upload" className="cursor-pointer">
										<span className="text-base font-medium text-blue-600 hover:text-blue-500">
											点击上传视频文件
										</span>
										<input
											id="video-upload"
											type="file"
											accept="video/*"
											className="sr-only"
											onChange={handleFileUpload}
										/>
									</label>
									<p className="text-sm text-gray-500">或将文件拖拽到此处</p>
								</div>
								<p className="text-xs text-gray-500 mt-2">
									支持 MP4, AVI, MOV 等格式，最大 100MB
								</p>
							</div>
						</div>

						{uploadProgress > 0 && uploadProgress < 100 && (
							<div className="w-full bg-gray-200 rounded-full h-2">
								<div
									className="bg-blue-600 h-2 rounded-full transition-all duration-300"
									style={{ width: `${uploadProgress}%` }}
								></div>
							</div>
						)}

						{ipfsData && (
							<div className="bg-green-50 border border-green-200 rounded-lg p-4">
								<div className="flex items-center justify-between">
									<div>
										<div className="font-medium text-green-800">
											文件已上传到 IPFS
										</div>
										<div className="text-sm text-green-600">
											哈希: {ipfsData.ipfsHash}
										</div>
									</div>
									<a
										href={ipfsData.ipfsUrl}
										target="_blank"
										rel="noopener noreferrer"
										className="text-blue-600 hover:text-blue-800"
									>
										查看文件
									</a>
								</div>
							</div>
						)}
					</div>

					{error && (
						<div className="text-red-500 text-sm bg-red-50 p-3 rounded">
							{error}
						</div>
					)}

					{storyError && (
						<div className="text-red-500 text-sm bg-red-50 p-3 rounded">
							Story Protocol 错误: {storyError}
						</div>
					)}
				</CardContent>
			</Card>

			{videoData && (
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center space-x-2">
							<Play className="w-5 h-5" />
							<span>{videoData.title}</span>
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="grid md:grid-cols-2 gap-6">
							<div className="space-y-4">
								<img
									src={videoData.thumbnail}
									alt={videoData.title}
									className="w-full rounded-lg shadow-lg"
								/>

								{/* YouTube 嵌入播放器 */}
								{videoData.embedUrl && (
									<div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
										<div className="aspect-video rounded-lg overflow-hidden">
											<iframe
												src={videoData.embedUrl}
												title={videoData.title}
												className="w-full h-full"
												frameBorder="0"
												allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
												allowFullScreen
											/>
										</div>
									</div>
								)}

								{downloadUrl && (
									<div className="bg-green-50 border border-green-200 rounded-lg p-4">
										<div className="flex items-center justify-between">
											<div>
												<div className="font-medium text-green-800">
													✅ 视频下载链接（第三方）
												</div>
												<div className="text-sm text-green-600">
													通过yt-dlp获取的临时链接
												</div>
											</div>
											<a
												href={downloadUrl}
												target="_blank"
												rel="noopener noreferrer"
												className="inline-flex items-center px-3 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
											>
												<Download className="w-4 h-4 mr-2" />
												下载
											</a>
										</div>
									</div>
								)}
							</div>

							<div className="space-y-4">
								<div className="grid grid-cols-3 gap-4 text-center">
									<div className="bg-blue-50 border border-blue-100 p-3 rounded-lg">
										<Eye className="w-5 h-5 mx-auto mb-1 text-blue-600" />
										<div className="text-sm text-blue-600">观看次数</div>
										<div className="font-semibold text-blue-800">
											{videoData.views}
										</div>
									</div>

									<div className="bg-green-50 border border-green-100 p-3 rounded-lg">
										<ThumbsUp className="w-5 h-5 mx-auto mb-1 text-green-600" />
										<div className="text-sm text-green-600">点赞数</div>
										<div className="font-semibold text-green-800">
											{videoData.likes}
										</div>
									</div>

									<div className="bg-purple-50 border border-purple-100 p-3 rounded-lg">
										<MessageCircle className="w-5 h-5 mx-auto mb-1 text-purple-600" />
										<div className="text-sm text-purple-600">评论数</div>
										<div className="font-semibold text-purple-800">
											{videoData.comments}
										</div>
									</div>
								</div>

								<div className="space-y-2">
									<div>
										<strong>频道:</strong> {videoData.channelTitle}
									</div>
									<div>
										<strong>发布时间:</strong>{" "}
										{new Date(videoData.publishedAt).toLocaleDateString(
											"zh-CN",
										)}
									</div>
									{videoData.duration && (
										<div>
											<strong>时长:</strong> {videoData.duration}
										</div>
									)}
									{videoData.definition && (
										<div>
											<strong>清晰度:</strong>{" "}
											{videoData.definition.toUpperCase()}
										</div>
									)}
									{videoData.watchUrl && (
										<div>
											<strong>原链接:</strong>{" "}
											<a
												href={videoData.watchUrl}
												target="_blank"
												rel="noopener noreferrer"
												className="text-blue-600 hover:text-blue-800 text-sm"
											>
												在YouTube观看
											</a>
										</div>
									)}
								</div>

								<div className="bg-gray-50 p-4 rounded-lg">
									<strong>描述:</strong>
									<p className="text-sm mt-2 text-gray-600 line-clamp-3">
										{videoData.description}
									</p>
								</div>

								{!isConnected ? (
									<div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
										<div className="flex items-center space-x-2 text-amber-700">
											<Wallet className="w-5 h-5" />
											<span className="font-medium">需要登录</span>
										</div>
										<p className="text-amber-600 text-sm mt-1">
											请先登录以获取钱包地址，然后才能注册到 Story Protocol
										</p>
									</div>
								) : (
									<>
										<div className="bg-green-50 border border-green-200 rounded-lg p-3 mb-3">
											<div className="text-sm text-green-800">
												<strong>钱包地址:</strong> {walletAddress || "Unknown"}
											</div>
										</div>
										<Button
											onClick={handleRegisterToStory}
											disabled={storyLoading}
											className="w-full"
										>
											{storyLoading ? (
												<Loader2 className="w-4 h-4 animate-spin mr-2" />
											) : null}
											注册到 Story Protocol
										</Button>
									</>
								)}
							</div>
						</div>
					</CardContent>
				</Card>
			)}

			{registrationResult && (
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center space-x-2 text-green-600">
							<div className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center">
								✓
							</div>
							<span>Story Protocol 注册结果</span>
						</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						<div className="bg-green-50 border border-green-200 rounded-lg p-4">
							<p className="text-green-800 font-medium">
								{registrationResult.message}
							</p>
						</div>

						<div className="grid md:grid-cols-2 gap-4">
							<div className="space-y-2">
								<div className="text-sm font-medium">交易 ID</div>
								<div className="bg-gray-100 p-2 rounded font-mono text-sm break-all">
									{registrationResult.transactionId}
								</div>
							</div>

							<div className="space-y-2">
								<div className="text-sm font-medium">IP 资产 ID</div>
								<div className="bg-gray-100 p-2 rounded font-mono text-sm break-all">
									{registrationResult.ipAssetId}
								</div>
							</div>
						</div>

						{registrationResult.status && (
							<div className="space-y-2">
								<div className="text-sm font-medium">状态</div>
								<div
									className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
										registrationResult.status === "confirmed"
											? "bg-green-100 text-green-800"
											: registrationResult.status === "demo"
												? "bg-blue-100 text-blue-800"
												: "bg-yellow-100 text-yellow-800"
									}`}
								>
									{registrationResult.status === "confirmed"
										? "已确认"
										: registrationResult.status === "demo"
											? "演示模式"
											: "处理中"}
								</div>
							</div>
						)}

						{registrationResult.note && (
							<div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
								<p className="text-blue-800 text-sm">
									<strong>提示:</strong> {registrationResult.note}
								</p>
							</div>
						)}

						<div className="pt-4 border-t">
							<details className="cursor-pointer">
								<summary className="text-sm font-medium text-gray-700 mb-2">
									查看详细数据
								</summary>
								<pre className="bg-gray-100 p-3 rounded text-xs overflow-auto max-h-64">
									{JSON.stringify(registrationResult.data, null, 2)}
								</pre>
							</details>
						</div>
					</CardContent>
				</Card>
			)}
		</div>
	);
}
