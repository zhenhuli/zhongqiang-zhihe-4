import { NextRequest, NextResponse } from 'next/server';
import { createDocument, getDocument, updateDocument } from '@/lib/memoryStore';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, parentId } = body;

    if (!name || name.trim() === '') {
      return NextResponse.json({ error: '文档名称不能为空' }, { status: 400 });
    }

    const newDoc = createDocument(name.trim(), parentId || null);
    return NextResponse.json(newDoc, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: '创建文档失败' }, { status: 500 });
  }
}
