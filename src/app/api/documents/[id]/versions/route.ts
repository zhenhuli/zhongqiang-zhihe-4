import { NextRequest, NextResponse } from 'next/server';
import { createVersionSnapshot, getVersionSnapshots, getDocument } from '@/lib/memoryStore';
import { User } from '@/types';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const snapshots = getVersionSnapshots(id);
    return NextResponse.json(snapshots);
  } catch (error) {
    return NextResponse.json({ error: '获取版本列表失败' }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { name, user } = body;

    if (!name || name.trim() === '') {
      return NextResponse.json({ error: '版本名称不能为空' }, { status: 400 });
    }

    if (!user) {
      return NextResponse.json({ error: '缺少用户信息' }, { status: 400 });
    }

    const doc = getDocument(id);
    if (!doc) {
      return NextResponse.json({ error: '文档不存在' }, { status: 404 });
    }

    const snapshot = createVersionSnapshot(id, name.trim(), user as User);
    if (!snapshot) {
      return NextResponse.json({ error: '创建版本快照失败' }, { status: 500 });
    }

    return NextResponse.json(snapshot, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: '创建版本快照失败' }, { status: 500 });
  }
}
