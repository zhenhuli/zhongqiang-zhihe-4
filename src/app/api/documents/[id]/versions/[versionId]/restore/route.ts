import { NextRequest, NextResponse } from 'next/server';
import { restoreVersion } from '@/lib/memoryStore';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; versionId: string }> }
) {
  try {
    const { id, versionId } = await params;
    const restoredDoc = restoreVersion(id, versionId);

    if (!restoredDoc) {
      return NextResponse.json({ error: '文档或版本不存在' }, { status: 404 });
    }

    return NextResponse.json(restoredDoc);
  } catch (error) {
    return NextResponse.json({ error: '恢复版本失败' }, { status: 500 });
  }
}
