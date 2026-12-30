import React from 'react';
import { Card, CardContent } from '../ui/card';
import { Users, UserCheck, Shield, Coffee } from 'lucide-react';
import { AdminUser } from '../../types/admin';

interface UserStatsProps {
  users: AdminUser[];
}

export function UserStats({ users }: UserStatsProps) {
  const stats = {
    total: users.length,
    customers: users.filter(u => u.role === 'customer').length,
    staff: users.filter(u => u.role === 'cashier' || u.role === 'manager').length,
    active: users.filter(u => u.status === 'active').length
  };

  const statCards = [
    {
      title: 'Total Users',
      value: stats.total,
      icon: Users,
      color: 'bg-blue-100 text-blue-600'
    },
    {
      title: 'Customers',
      value: stats.customers,
      icon: Coffee,
      color: 'bg-green-100 text-green-600'
    },
    {
      title: 'Staff Members',
      value: stats.staff,
      icon: Shield,
      color: 'bg-purple-100 text-purple-600'
    },
    {
      title: 'Active Users',
      value: stats.active,
      icon: UserCheck,
      color: 'bg-amber-100 text-amber-600'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      {statCards.map((stat) => {
        const IconComponent = stat.icon;
        return (
          <Card key={stat.title}>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${stat.color}`}>
                  <IconComponent className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">{stat.title}</p>
                  <p className="text-xl text-gray-900">{stat.value}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}