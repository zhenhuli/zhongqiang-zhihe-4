import { NextResponse } from 'next/server';
import { store } from '@/lib/store';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const clubId = searchParams.get('clubId');

  if (!clubId) {
    return NextResponse.json(
      { error: '请提供社团ID' },
      { status: 400 }
    );
  }

  const members = store.getMembersByClubId(clubId);
  return NextResponse.json(members);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { clubId, userId, userName, role } = body;

    if (!clubId || !userId || !userName) {
      return NextResponse.json(
        { error: '社团ID、用户ID和用户名不能为空' },
        { status: 400 }
      );
    }

    const club = store.getClubById(clubId);
    if (!club) {
      return NextResponse.json(
        { error: '社团不存在' },
        { status: 404 }
      );
    }

    const member = store.addMember({
      clubId,
      userId,
      userName,
      role: role || 'member'
    });

    return NextResponse.json(member, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: '添加成员失败' },
      { status: 500 }
    );
  }
}
