import { NextResponse } from 'next/server';
import { store } from '@/lib/store';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const activityId = searchParams.get('activityId');

  let registrations;
  if (activityId) {
    registrations = store.getActivityRegistrationsByActivityId(activityId);
  } else {
    registrations = store.getActivityRegistrations();
  }

  return NextResponse.json(registrations);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { activityId, userId, userName, phone } = body;

    if (!activityId || !userId || !userName) {
      return NextResponse.json(
        { error: '活动ID、用户ID和用户名不能为空' },
        { status: 400 }
      );
    }

    const activity = store.getActivityById(activityId);
    if (!activity) {
      return NextResponse.json(
        { error: '活动不存在' },
        { status: 404 }
      );
    }

    const registration = store.registerActivity({
      activityId,
      userId,
      userName,
      phone: phone || ''
    });

    if (!registration) {
      return NextResponse.json(
        { error: '报名失败，可能是活动已满或您已报名' },
        { status: 400 }
      );
    }

    return NextResponse.json(registration, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: '报名活动失败' },
      { status: 500 }
    );
  }
}
