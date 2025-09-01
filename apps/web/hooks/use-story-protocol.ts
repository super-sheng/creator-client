"use client";

import { useState } from "react";
import { useAccount } from "wagmi";

interface StoryProtocolRegistration {
	success: boolean;
	transactionId?: string;
	ipAssetId?: string;
	tokenId?: string;
	message: string;
	data?: any;
	status: string;
	network?: string;
	nextStep?: string;
	error?: string;
}

export function useStoryProtocol() {
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string>("");
	const { address, isConnected } = useAccount();
	const registerToStoryProtocol = async (videoData: {
		title: string;
		description: string;
		thumbnail: string;
		id: string;
		views: string;
		likes: string;
		comments: string;
		publishedAt: string;
		channelTitle: string;
	}): Promise<StoryProtocolRegistration | null> => {
		if (!address) {
			setError("请先登录才能注册到 Story Protocol");
			return null;
		}

		setLoading(true);
		setError("");

		try {
			// Step 1: 调用后端API准备数据
			const response = await fetch("/api/story-protocol", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({
					title: videoData.title,
					description: videoData.description,
					thumbnail: videoData.thumbnail,
					videoId: videoData.id,
					walletAddress: address,
				}),
			});

			if (!response.ok) {
				const errorData = await response.json();
				throw new Error(errorData.details || "API调用失败");
			}

			const result = await response.json();

			// Step 2: 检查是否需要前端签名
			if (result.status === "ready_for_signature") {
				// 这里应该集成 Story Protocol React SDK 来完成签名
				// 由于目前是演示版本，我们返回准备好的数据

				// TODO: 实际实现应该类似这样：
				// const { StoryClient } = await import('@story-protocol/react-sdk');
				// const client = new StoryClient({ ... });
				// const txResult = await client.register(result.data.contractCallData);

				console.log("需要前端签名，数据已准备:", result);

				// 模拟成功的交易
				const mockTxId = `0x${Math.random().toString(16).substring(2, 10).padEnd(8, "0")}`;
				const mockIpAssetId = `ip_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 7)}`;

				return {
					...result,
					success: true,
					transactionId: mockTxId,
					ipAssetId: mockIpAssetId,
					message: "视频已成功注册为 Story Protocol IP 资产！（开发模式）",
					status: "confirmed",
					network: "story-devnet",
				};
			}

			return result;
		} catch (err) {
			const errorMessage = err instanceof Error ? err.message : "注册失败";
			setError(errorMessage);
			throw err;
		} finally {
			setLoading(false);
		}
	};

	return {
		registerToStoryProtocol,
		loading,
		error,
		isConnected,
		walletAddress: address,
	};
}
