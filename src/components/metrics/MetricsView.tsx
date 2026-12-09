import React from 'react';
import { MetricsDashboard } from './MetricsDashboard';
import { PomodoroTimer } from './PomodoroTimer';
import { DailyStandupForm } from './DailyStandupForm';

export const MetricsView: React.FC = () => {
  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-10">
      {/* Top Section: Dashboard KPIs & 7-Day Chart (HU-12) */}
      <MetricsDashboard />

      {/* Bottom Section: Pomodoro Timer (HU-10) & Daily Standup (HU-11) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <PomodoroTimer />
        <DailyStandupForm />
      </div>
    </div>
  );
};

