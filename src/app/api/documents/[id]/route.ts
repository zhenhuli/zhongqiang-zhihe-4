import { NextRequest, NextResponse } from 'next/server';
import { getDocument, updateDocument } from '@/lib/memoryStore';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const doc = getDocument(id);

    if (!doc) {
      return NextResponse.json({ error: '文档不存在' }, { status: 404 });
    }

    return NextResponse.json(doc);
  } catch (error) {
    return NextResponse.json({ error: '获取文档失败' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { content } = body;

    if (content === undefined) {
      return NextResponse.json({ error: '缺少内容参数' }, { status: 400 });
    }

    const updatedDoc = updateDocument(id, content);

    if (!updatedDoc) {
      return NextResponse.json({ error: '文档不存在' }, { status: 404 });
    }

    return NextResponse.json(updatedDoc);
  } catch (error) {
    return NextResponse.json({ error: '更新文档失败' }, { status: 500 });
  }
}
