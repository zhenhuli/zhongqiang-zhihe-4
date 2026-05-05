import { NextRequest, NextResponse } from 'next/server';
import { getDirectoryTree, createDirectory, renameNode, deleteNode, findNodeById } from '@/lib/memoryStore';

export async function GET() {
  const tree = getDirectoryTree();
  return NextResponse.json(tree);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, parentId, type } = body;

    if (!name || name.trim() === '') {
      return NextResponse.json({ error: '名称不能为空' }, { status: 400 });
    }

    if (type === 'directory') {
      const newDir = createDirectory(name.trim(), parentId || null);
      return NextResponse.json(newDir, { status: 201 });
    }

    return NextResponse.json({ error: '无效的类型' }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ error: '请求处理失败' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { nodeId, newName } = body;

    if (!nodeId || !newName || newName.trim() === '') {
      return NextResponse.json({ error: '缺少必要参数' }, { status: 400 });
    }

    const success = renameNode(nodeId, newName.trim());
    if (!success) {
      return NextResponse.json({ error: '节点不存在' }, { status: 404 });
    }

    const tree = getDirectoryTree();
    const updatedNode = findNodeById(tree, nodeId);
    return NextResponse.json(updatedNode);
  } catch (error) {
    return NextResponse.json({ error: '请求处理失败' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const nodeId = searchParams.get('nodeId');

    if (!nodeId) {
      return NextResponse.json({ error: '缺少 nodeId 参数' }, { status: 400 });
    }

    const success = deleteNode(nodeId);
    if (!success) {
      return NextResponse.json({ error: '节点不存在' }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: '请求处理失败' }, { status: 500 });
  }
}
