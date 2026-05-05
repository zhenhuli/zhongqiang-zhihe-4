import { v4 as uuidv4 } from 'uuid';
import type { 
  Club, 
  Member, 
  Recruitment, 
  RecruitmentApplication, 
  Activity, 
  ActivityRegistration 
} from './types';

class Store {
  private clubs: Map<string, Club> = new Map();
  private members: Map<string, Member> = new Map();
  private recruitments: Map<string, Recruitment> = new Map();
  private recruitmentApplications: Map<string, RecruitmentApplication> = new Map();
  private activities: Map<string, Activity> = new Map();
  private activityRegistrations: Map<string, ActivityRegistration> = new Map();

  constructor() {
    this.initializeSampleData();
  }

  private initializeSampleData() {
    const clubId1 = uuidv4();
    const clubId2 = uuidv4();

    this.clubs.set(clubId1, {
      id: clubId1,
      name: '计算机协会',
      description: '致力于推广计算机技术，组织技术分享和编程竞赛活动。',
      recruitmentRequirements: '热爱编程，有一定的计算机基础，积极参与社团活动。',
      createdAt: new Date('2024-01-15'),
      updatedAt: new Date('2024-01-15')
    });

    this.clubs.set(clubId2, {
      id: clubId2,
      name: '书法协会',
      description: '传承中华书法艺术，定期开展书法练习和展览活动。',
      recruitmentRequirements: '对书法感兴趣，有一定的书法基础或愿意从零开始学习。',
      createdAt: new Date('2024-02-20'),
      updatedAt: new Date('2024-02-20')
    });

    this.members.set(uuidv4(), {
      id: uuidv4(),
      clubId: clubId1,
      userId: 'user1',
      userName: '张三',
      role: 'admin',
      joinedAt: new Date('2024-01-15')
    });

    this.activities.set(uuidv4(), {
      id: uuidv4(),
      clubId: clubId1,
      title: '编程竞赛培训',
      description: '为即将到来的大学生编程竞赛进行专项培训，讲解算法和数据结构。',
      startTime: new Date('2026-05-10T18:00:00'),
      endTime: new Date('2026-05-10T21:00:00'),
      location: '教学楼A301',
      maxParticipants: 30,
      createdAt: new Date('2026-04-20')
    });

    this.recruitments.set(uuidv4(), {
      id: uuidv4(),
      clubId: clubId1,
      title: '2026学年春季招新',
      content: '计算机协会春季招新开始了！我们欢迎所有热爱计算机技术的同学加入。',
      requirements: '1. 对编程感兴趣\n2. 有一定的时间参与社团活动\n3. 愿意学习新技术',
      deadline: new Date('2026-06-01'),
      createdAt: new Date('2026-04-15')
    });
  }

  // 社团管理
  getClubs(): Club[] {
    return Array.from(this.clubs.values());
  }

  getClubById(id: string): Club | undefined {
    return this.clubs.get(id);
  }

  createClub(data: Omit<Club, 'id' | 'createdAt' | 'updatedAt'>): Club {
    const id = uuidv4();
    const now = new Date();
    const club: Club = {
      ...data,
      id,
      createdAt: now,
      updatedAt: now
    };
    this.clubs.set(id, club);
    return club;
  }

  updateClub(id: string, data: Partial<Omit<Club, 'id' | 'createdAt'>>): Club | undefined {
    const club = this.clubs.get(id);
    if (!club) return undefined;
    
    const updatedClub = { ...club, ...data, updatedAt: new Date() };
    this.clubs.set(id, updatedClub);
    return updatedClub;
  }

  deleteClub(id: string): boolean {
    return this.clubs.delete(id);
  }

  // 成员管理
  getMembersByClubId(clubId: string): Member[] {
    return Array.from(this.members.values()).filter(m => m.clubId === clubId);
  }

  getMemberById(id: string): Member | undefined {
    return this.members.get(id);
  }

  addMember(data: Omit<Member, 'id' | 'joinedAt'>): Member {
    const id = uuidv4();
    const member: Member = {
      ...data,
      id,
      joinedAt: new Date()
    };
    this.members.set(id, member);
    return member;
  }

  updateMember(id: string, data: Partial<Omit<Member, 'id' | 'clubId' | 'userId' | 'joinedAt'>>): Member | undefined {
    const member = this.members.get(id);
    if (!member) return undefined;
    
    const updatedMember = { ...member, ...data };
    this.members.set(id, updatedMember);
    return updatedMember;
  }

  removeMember(id: string): boolean {
    return this.members.delete(id);
  }

  // 招新管理
  getRecruitments(): Recruitment[] {
    return Array.from(this.recruitments.values());
  }

  getRecruitmentById(id: string): Recruitment | undefined {
    return this.recruitments.get(id);
  }

  getRecruitmentsByClubId(clubId: string): Recruitment[] {
    return Array.from(this.recruitments.values()).filter(r => r.clubId === clubId);
  }

  createRecruitment(data: Omit<Recruitment, 'id' | 'createdAt'>): Recruitment {
    const id = uuidv4();
    const recruitment: Recruitment = {
      ...data,
      id,
      createdAt: new Date()
    };
    this.recruitments.set(id, recruitment);
    return recruitment;
  }

  // 招新申请
  getRecruitmentApplications(): RecruitmentApplication[] {
    return Array.from(this.recruitmentApplications.values());
  }

  getRecruitmentApplicationById(id: string): RecruitmentApplication | undefined {
    return this.recruitmentApplications.get(id);
  }

  getRecruitmentApplicationsByRecruitmentId(recruitmentId: string): RecruitmentApplication[] {
    return Array.from(this.recruitmentApplications.values())
      .filter(a => a.recruitmentId === recruitmentId);
  }

  getRecruitmentApplicationsByClubId(clubId: string): RecruitmentApplication[] {
    return Array.from(this.recruitmentApplications.values())
      .filter(a => a.clubId === clubId);
  }

  createRecruitmentApplication(data: Omit<RecruitmentApplication, 'id' | 'status' | 'appliedAt'>): RecruitmentApplication {
    const id = uuidv4();
    const application: RecruitmentApplication = {
      ...data,
      id,
      status: 'pending',
      appliedAt: new Date()
    };
    this.recruitmentApplications.set(id, application);
    return application;
  }

  reviewRecruitmentApplication(id: string, status: 'approved' | 'rejected'): RecruitmentApplication | undefined {
    const application = this.recruitmentApplications.get(id);
    if (!application) return undefined;
    
    const updatedApplication = {
      ...application,
      status,
      reviewedAt: new Date()
    };
    this.recruitmentApplications.set(id, updatedApplication);

    if (status === 'approved') {
      this.addMember({
        clubId: application.clubId,
        userId: application.userId,
        userName: application.userName,
        role: 'member'
      });
    }

    return updatedApplication;
  }

  // 活动管理
  getActivities(): Activity[] {
    return Array.from(this.activities.values());
  }

  getActivityById(id: string): Activity | undefined {
    return this.activities.get(id);
  }

  getActivitiesByClubId(clubId: string): Activity[] {
    return Array.from(this.activities.values()).filter(a => a.clubId === clubId);
  }

  createActivity(data: Omit<Activity, 'id' | 'createdAt'>): Activity {
    const id = uuidv4();
    const activity: Activity = {
      ...data,
      id,
      createdAt: new Date()
    };
    this.activities.set(id, activity);
    return activity;
  }

  // 活动报名
  getActivityRegistrations(): ActivityRegistration[] {
    return Array.from(this.activityRegistrations.values());
  }

  getActivityRegistrationsByActivityId(activityId: string): ActivityRegistration[] {
    return Array.from(this.activityRegistrations.values())
      .filter(r => r.activityId === activityId);
  }

  registerActivity(data: Omit<ActivityRegistration, 'id' | 'registeredAt'>): ActivityRegistration | null {
    const activity = this.activities.get(data.activityId);
    if (!activity) return null;

    const existingRegistrations = this.getActivityRegistrationsByActivityId(data.activityId);
    if (existingRegistrations.length >= activity.maxParticipants) {
      return null;
    }

    const alreadyRegistered = existingRegistrations.some(r => r.userId === data.userId);
    if (alreadyRegistered) {
      return null;
    }

    const id = uuidv4();
    const registration: ActivityRegistration = {
      ...data,
      id,
      registeredAt: new Date()
    };
    this.activityRegistrations.set(id, registration);
    return registration;
  }
}

// 使用 globalThis 缓存 store 实例，避免热重载时数据丢失
const globalStore = globalThis as typeof globalThis & {
  campusClubStore?: Store;
};

export const store = globalStore.campusClubStore || (globalStore.campusClubStore = new Store());
