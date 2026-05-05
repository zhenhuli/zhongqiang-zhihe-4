import { NextResponse } from 'next/server';
import { store } from '@/lib/store';

type Params = {
  params: {
    id: string;
  };
};

export async function GET(request: Request, { params }: Params) {
  const member = store.getMemberById(params.id);
  
  if (!member) {
    return NextResponse.json(
      { error: '成员不存在' },
      { status: 404 }
    );
  }

  return NextResponse.json(member);
}

export async function PUT(request: Request, { params }: Params) {
  try {
    const body = await request.json();
    const { role } = body;

    if (role && role !== 'admin' && role !== 'member') {
      return NextResponse.json(
        { error: '角色必须是 admin 或 member' },
        { status: 400 }
      );
    }

    const updatedMember = store.updateMember(params.id, {
      role
    });

    if (!updatedMember) {
      return NextResponse.json(
        { error: '成员不存在' },
        { status: 404 }
      );
    }

    return NextResponse.json(updatedMember);
  } catch (error) {
    return NextResponse.json(
      { error: '更新成员失败' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request, { params }: Params) {
  const success = store.removeMember(params.id);

  if (!success) {
    return NextResponse.json(
      { error: '成员不存在' },
      { status: 404 }
    );
  }

  return NextResponse.json({ message: '删除成功' });
}
