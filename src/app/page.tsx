import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-100">
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            校园社团管理系统
          </h1>
          <p className="text-lg text-gray-600">
            一个功能完整的校园社团管理平台，支持社团创建、招新、活动组织和成员管理
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Link
            href="/clubs"
            className="block p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow"
          >
            <div className="w-12 h-12 bg-blue-500 text-white rounded-lg flex items-center justify-center mb-4">
              <span className="text-xl font-bold">团</span>
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">社团管理</h2>
            <p className="text-gray-600">
              创建新社团，查看所有社团信息，管理社团详情和成员
            </p>
          </Link>

          <Link
            href="/activities"
            className="block p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow"
          >
            <div className="w-12 h-12 bg-green-500 text-white rounded-lg flex items-center justify-center mb-4">
              <span className="text-xl font-bold">活</span>
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">活动日历</h2>
            <p className="text-gray-600">
              查看和管理社团活动，发起新活动，参与活动报名
            </p>
          </Link>

          <Link
            href="/recruitment"
            className="block p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow"
          >
            <div className="w-12 h-12 bg-purple-500 text-white rounded-lg flex items-center justify-center mb-4">
              <span className="text-xl font-bold">招</span>
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">招新公告</h2>
            <p className="text-gray-600">
              发布招新信息，查看招新公告，申请加入社团
            </p>
          </Link>

          <Link
            href="/members"
            className="block p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow"
          >
            <div className="w-12 h-12 bg-orange-500 text-white rounded-lg flex items-center justify-center mb-4">
              <span className="text-xl font-bold">成</span>
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">成员管理</h2>
            <p className="text-gray-600">
              管理社团成员，审核入社申请，设置成员角色
            </p>
          </Link>
        </div>

        <div className="mt-12 text-center text-gray-500 text-sm">
          <p>© 2026 校园社团管理系统 - 使用 Next.js + TypeScript + Tailwind CSS 构建</p>
        </div>
      </div>
    </main>
  );
}
