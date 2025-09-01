import { type NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
	try {
		const formData = await request.formData();
		const file = formData.get("file") as File;
		const metadata = formData.get("metadata") as string;

		if (!file) {
			return NextResponse.json({ error: "缺少文件" }, { status: 400 });
		}

		// 检查文件大小（限制为100MB）
		const maxSize = 100 * 1024 * 1024; // 100MB
		if (file.size > maxSize) {
			return NextResponse.json(
				{ error: "文件太大，最大支持100MB" },
				{ status: 400 },
			);
		}

		// 检查文件类型
		const allowedTypes = [
			"video/mp4",
			"video/avi",
			"video/mov",
			"video/wmv",
			"video/flv",
			"video/webm",
		];

		if (!allowedTypes.includes(file.type)) {
			return NextResponse.json(
				{ error: `不支持的文件类型: ${file.type}` },
				{ status: 400 },
			);
		}

		console.log("上传文件:", {
			name: file.name,
			size: file.size,
			type: file.type,
		});

		// 方案1: 使用 Pinata 上传到 IPFS
		if (process.env.PINATA_API_KEY && process.env.PINATA_SECRET_KEY) {
			try {
				const pinataFormData = new FormData();
				pinataFormData.append("file", file);

				const pinataMetadata = {
					name: file.name,
					keyvalues: metadata ? JSON.parse(metadata) : {},
				};
				pinataFormData.append("pinataMetadata", JSON.stringify(pinataMetadata));

				const pinataResponse = await fetch(
					"https://api.pinata.cloud/pinning/pinFileToIPFS",
					{
						method: "POST",
						headers: {
							pinata_api_key: process.env.PINATA_API_KEY,
							pinata_secret_api_key: process.env.PINATA_SECRET_KEY,
						},
						body: pinataFormData,
					},
				);

				if (!pinataResponse.ok) {
					throw new Error(`Pinata上传失败: ${pinataResponse.status}`);
				}

				const pinataData = await pinataResponse.json();

				return NextResponse.json({
					success: true,
					ipfsHash: pinataData.IpfsHash,
					ipfsUrl: `https://gateway.pinata.cloud/ipfs/${pinataData.IpfsHash}`,
					publicUrl: `https://ipfs.io/ipfs/${pinataData.IpfsHash}`,
					service: "pinata",
					fileSize: file.size,
					fileName: file.name,
					contentType: file.type,
					timestamp: new Date().toISOString(),
				});
			} catch (pinataError) {
				console.error("Pinata上传错误:", pinataError);
			}
		}

		// 如果没有配置IPFS服务，返回指导信息
		return NextResponse.json(
			{
				success: false,
				error: "未配置IPFS上传服务",
				message: "需要配置IPFS存储服务来上传文件",
				configuration: {
					pinata: {
						required: ["PINATA_API_KEY", "PINATA_SECRET_KEY"],
						signup: "https://pinata.cloud",
						description: "最受欢迎的IPFS pinning服务",
					},
				},
				alternatives: [
					{
						method: "本地IPFS节点",
						description: "运行本地IPFS节点并上传文件",
						command: "ipfs add <filename>",
					},
					{
						method: "第三方工具",
						description: "使用IPFS桌面应用或其他工具上传",
						tools: ["IPFS Desktop", "ipfs-upload.com"],
					},
				],
			},
			{ status: 500 },
		);
	} catch (error) {
		console.error("IPFS上传处理错误:", error);
		return NextResponse.json(
			{
				error: "处理文件上传时发生错误",
				details: error instanceof Error ? error.message : "未知错误",
			},
			{ status: 500 },
		);
	}
}
