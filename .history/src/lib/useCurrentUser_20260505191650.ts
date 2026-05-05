'use client';

import { useState, useEffect } from 'react';
import { User } from '@/types';
import { v4 as uuidv4 } from 'uuid';

const STORAGE_KEY = 'team-docs-current-user';

const userNames = [
  '张三', '李四', '王五', '赵六', '钱七',
  '孙八', '周九', '吴十', '郑十一', '王十二',
];

const userColors = [
  '#FF5733', '#33FF57', '#3357FF', '#FF33F5', '#FFD700',
  '#33FFF5', '#FF9933', '#5733FF', '#33FF99', '#FF3333',
];

export function useCurrentUser(): User {
  const [user, setUser] = useState<User>({
    id: '',
    name: '',
    color: '',
  });

  useEffect(() => {
    let stored = localStorage.getItem(STORAGE_KEY);
    let userData: User;

    if (stored) {
      try {
        userData = JSON.parse(stored);
      } catch {
        userData = generateNewUser();
      }
    } else {
      userData = generateNewUser();
    }

    setUser(userData);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(userData));
  }, []);

  return user;
}

function generateNewUser(): User {
  const randomIndex = Math.floor(Math.random() * userNames.length);
  return {
    id: uuidv4(),
    name: userNames[randomIndex],
    color: userColors[randomIndex % userColors.length],
  };
}
