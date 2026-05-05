import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-between p-24">
      <div className="z-10 w-full max-w-5xl items-center justify-between font-mono text-sm">
        <h1 className="text-4xl font-bold text-center mb-8">校园社团管理系统</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Link href="/clubs" className="group">
            <div className="p-6 border rounded-lg hover:border-blue-500 hover:shadow-lg transition-all">
              <h2 className="text-xl font-semibold mb-2 group-hover:text-blue-600">社团列表</h2>
              <p className="text-gray-600">查看所有社团信息，创建新社团</p>
            </div>
          </Link>
          
          <Link href="/activities" className="group">
            <div className="p-6 border rounded-lg hover:border-blue-500 hover:shadow-lg transition-all">
              <h2 className="text-xl font-semibold mb-2 group-hover:text-blue-600">活动日历</h2>
              <p className="text-gray-600">查看和管理社团活动，参与活动报名</p>
            </div>
          </Link>
          
          <Link href="/recruitment" className="group">
            <div className="p-6 border rounded-lg hover:border-blue-500 hover:shadow-lg transition-all">
              <h2 className="text-xl font-semibold mb-2 group-hover:text-blue-600">招新公告</h2>
              <p className="text-gray-600">发布和查看招新信息，申请加入社团</p>
            </div>
          </Link>
          
          <Link href="/members" className="group">
            <div className="p-6 border rounded-lg hover:border-blue-500 hover:shadow-lg transition-all">
              <h2 className="text-xl font-semibold mb-2 group-hover:text-blue-600">成员管理</h2>
              <p className="text-gray-600">管理社团成员，审核入社申请</p>
            </div>
          </Link>
        </div>
      </div>
    </main>
  );
}
