import { NextRequest, NextResponse } from 'next/server';
import { joinDocument, leaveDocument, getOnlineEditors, getAllOnlineEditors } from '@/lib/memoryStore';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const documentId = searchParams.get('documentId');

    if (documentId) {
      const editors = getOnlineEditors(documentId);
      return NextResponse.json(editors);
    }

    const allEditors = getAllOnlineEditors();
    return NextResponse.json(allEditors);
  } catch (error) {
    return NextResponse.json({ error: '获取在线用户失败' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, documentId, userName, userColor, action } = body;

    if (!userId || !documentId || !action) {
      return NextResponse.json({ error: '缺少必要参数' }, { status: 400 });
    }

    if (action === 'join') {
      if (!userName || !userColor) {
        return NextResponse.json({ error: '缺少用户信息' }, { status: 400 });
      }
      const editor = joinDocument(userId, documentId, userName, userColor);
      return NextResponse.json(editor, { status: 201 });
    }

    if (action === 'leave') {
      const success = leaveDocument(userId, documentId);
      return NextResponse.json({ success });
    }

    return NextResponse.json({ error: '无效的操作' }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ error: '操作失败' }, { status: 500 });
  }
}
