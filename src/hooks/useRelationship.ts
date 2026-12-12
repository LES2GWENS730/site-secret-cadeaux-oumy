import { useEffect, useState } from "react";
import { START } from "../config";

function monthDifference(start: Date, end: Date) {
  let months = (end.getFullYear() - start.getFullYear()) * 12 + end.getMonth() - start.getMonth();
  const anchor = new Date(start);
  anchor.setMonth(anchor.getMonth() + months);
  if (anchor > end) months--;
  const nextAnchor = new Date(start);
  nextAnchor.setMonth(nextAnchor.getMonth() + months);
  const days = Math.floor((end.getTime() - nextAnchor.getTime()) / 86400000);
  return { months, days };
}
export function useRelationship() {
  const [, tick] = useState(0);
  useEffect(() => { const id = window.setInterval(() => tick(v => v + 1), 1000); return () => clearInterval(id); }, []);
  const now = new Date();
  const safeNow = now < START ? START : now;
  const secondsTotal = Math.floor((safeNow.getTime() - START.getTime()) / 1000);
  const totalDays = Math.floor(secondsTotal / 86400);
  const { months, days } = monthDifference(START, safeNow);
  const nextMonth = new Date(START); nextMonth.setMonth(nextMonth.getMonth() + months + 1);
  const milestones = [150, 200, 250, 300, 365, 500, 730, 1000];
  const nextMilestone = milestones.find(n => n > totalDays) ?? (Math.floor(totalDays / 100) + 1) * 100;
  return { months, days, totalDays, weeks: Math.floor(totalDays / 7), weekDays: totalDays % 7,
    hours: Math.floor(secondsTotal / 3600) % 24, minutes: Math.floor(secondsTotal / 60) % 60,
    seconds: secondsTotal % 60, daysToNext: Math.max(0, Math.ceil((nextMonth.getTime() - safeNow.getTime()) / 86400000)),
    nextDate: nextMonth.toLocaleDateString("fr-FR"), nextMilestone, daysToMilestone: nextMilestone - totalDays };
}