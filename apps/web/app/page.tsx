import Header from "@/components/header";
import VideoAnalyzer from "@/components/video-analyzer";

export default function Page() {
	return (
		<div className="min-h-svh bg-gradient-to-br from-blue-50 via-white to-purple-50">
			<Header />
			<div className="container mx-auto pt-24 pb-8 px-4">
				<div className="text-center mb-8">
					{/* <h1 className="text-4xl font-bold text-gray-900 mb-2">
						YouTube 视频分析器
					</h1>
					<p className="text-gray-600">
						输入 YouTube 链接，获取视频信息并注册到 Story Protocol
					</p> */}
				</div>
				<VideoAnalyzer />
			</div>
		</div>
	);
}
