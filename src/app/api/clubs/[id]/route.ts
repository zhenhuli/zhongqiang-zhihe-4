import { NextResponse } from 'next/server';
import { store } from '@/lib/store';

type Params = {
  params: {
    id: string;
  };
};

export async function GET(request: Request, { params }: Params) {
  const club = store.getClubById(params.id);
  
  if (!club) {
    return NextResponse.json(
      { error: '社团不存在' },
      { status: 404 }
    );
  }

  const members = store.getMembersByClubId(params.id);
  const activities = store.getActivitiesByClubId(params.id);
  const recruitments = store.getRecruitmentsByClubId(params.id);

  return NextResponse.json({
    club,
    members,
    activities,
    recruitments
  });
}

export async function PUT(request: Request, { params }: Params) {
  try {
    const body = await request.json();
    const { name, description, recruitmentRequirements } = body;

    const updatedClub = store.updateClub(params.id, {
      name,
      description,
      recruitmentRequirements
    });

    if (!updatedClub) {
      return NextResponse.json(
        { error: '社团不存在' },
        { status: 404 }
      );
    }

    return NextResponse.json(updatedClub);
  } catch (error) {
    return NextResponse.json(
      { error: '更新社团失败' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request, { params }: Params) {
  const success = store.deleteClub(params.id);

  if (!success) {
    return NextResponse.json(
      { error: '社团不存在' },
      { status: 404 }
    );
  }

  return NextResponse.json({ message: '删除成功' });
}
