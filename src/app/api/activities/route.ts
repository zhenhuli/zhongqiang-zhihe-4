import { NextResponse } from 'next/server';
import { store } from '@/lib/store';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const clubId = searchParams.get('clubId');

  let activities;
  if (clubId) {
    activities = store.getActivitiesByClubId(clubId);
  } else {
    activities = store.getActivities();
  }

  return NextResponse.json(activities);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { clubId, title, description, startTime, endTime, location, maxParticipants } = body;

    if (!clubId || !title || !startTime || !endTime || !location) {
      return NextResponse.json(
        { error: '社团ID、标题、开始时间、结束时间和地点不能为空' },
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

    const activity = store.createActivity({
      clubId,
      title,
      description: description || '',
      startTime: new Date(startTime),
      endTime: new Date(endTime),
      location,
      maxParticipants: maxParticipants || 50
    });

    return NextResponse.json(activity, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: '创建活动失败' },
      { status: 500 }
    );
  }
}
