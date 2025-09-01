"use client";

import {
	useWeb3AuthConnect,
	useWeb3AuthDisconnect,
	useWeb3AuthUser,
} from "@web3auth/modal/react";
import { Button } from "@workspace/ui/components/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu";
import { LogOut, User } from "lucide-react";
import Image from "next/image";
import { useAccount } from "wagmi";

export default function Header() {
	const {
		connect,
		loading: connectLoading,
		isConnected,
	} = useWeb3AuthConnect();
	const { disconnect, loading: disconnectLoading } = useWeb3AuthDisconnect();
	const { userInfo } = useWeb3AuthUser();
	const { address } = useAccount();
	console.log("address: ", address);
	const loading = connectLoading || disconnectLoading;

	return (
		<header className="fixed top-0 left-0 right-0 z-50 flex justify-center">
			<div className="w-4/5 max-w-7xl mx-auto">
				<div className="backdrop-blur-md bg-white/10 border border-white/20 rounded-2xl mt-4 shadow-lg">
					<div className="px-6 py-4 flex items-center justify-between">
						{/* 左侧 - 暂时为空 */}
						<div className="flex-1">{/* 预留空间给 logo 或导航 */}</div>

						{/* 右侧 - 登录区域 */}
						<div className="flex items-center space-x-4">
							{isConnected ? (
								<DropdownMenu>
									<DropdownMenuTrigger asChild>
										<div className="flex items-center space-x-3 cursor-pointer hover:opacity-80 transition-opacity">
											{userInfo?.profileImage ? (
												<Image
													src={userInfo.profileImage}
													alt="Profile"
													width={32}
													height={32}
													className="w-8 h-8 rounded-full border-2 border-white/30"
												/>
											) : (
												<div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center">
													<User className="w-4 h-4 text-white" />
												</div>
											)}

											<div className="hidden sm:block">
												<div className="text-sm font-medium text-white">
													{userInfo?.name || userInfo?.email || "用户"}
												</div>
												{userInfo?.email && (
													<div className="text-xs text-white/70 truncate max-w-32">
														{userInfo.email}
													</div>
												)}
											</div>
										</div>
									</DropdownMenuTrigger>
									<DropdownMenuContent className="bg-white border-gray-200 shadow-lg">
										<DropdownMenuItem
											onClick={() => disconnect()}
											disabled={loading}
											className="cursor-pointer text-gray-900 hover:bg-gray-100 focus:bg-gray-100"
										>
											<LogOut className="w-4 h-4 mr-2" />
											退出登录
										</DropdownMenuItem>
									</DropdownMenuContent>
								</DropdownMenu>
							) : (
								<Button
									onClick={connect}
									disabled={loading}
									className="bg-black/80 text-white border border-white/20 hover:bg-black hover:border-white/40 shadow-lg backdrop-blur-sm cursor-pointer transition-all duration-200 hover:scale-105 active:scale-95"
								>
									<User className="w-4 h-4 mr-2" />
									{loading ? "登录中..." : "登录"}
								</Button>
							)}
						</div>
					</div>
				</div>
			</div>
		</header>
	);
}
