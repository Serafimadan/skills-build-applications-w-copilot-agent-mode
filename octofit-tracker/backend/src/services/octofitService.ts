import { Activity, Team, User, Workout } from '../models/index.js';
import { Types } from 'mongoose';

function badRequest(message: string) {
  return Object.assign(new Error(message), { status: 400 });
}

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(input: unknown) {
  if (!input || typeof input !== 'object') {
    throw badRequest('Invalid activity');
  }

  const { userId, teamId, type, minutes } = input as {
    userId?: unknown;
    teamId?: unknown;
    type?: unknown;
    minutes?: unknown;
  };

  if (
    typeof userId !== 'string' ||
    typeof teamId !== 'string' ||
    typeof type !== 'string' ||
    !type.trim() ||
    typeof minutes !== 'number' ||
    !Number.isFinite(minutes) ||
    minutes < 1
  ) {
    throw badRequest('Invalid activity');
  }

  if (!Types.ObjectId.isValid(userId) || !Types.ObjectId.isValid(teamId)) {
    throw badRequest('Invalid activity reference');
  }

  const [user, team] = await Promise.all([
    User.findById(userId).lean(),
    Team.findById(teamId).lean(),
  ]);

  if (!user || !team) {
    throw badRequest('Activity references must exist');
  }

  return Activity.create({
    user: userId,
    team: teamId,
    type: type.trim(),
    minutes,
    points: minutes,
    occurredAt: new Date(),
  });
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(_input: unknown) {
  if (!_input || typeof _input !== 'object') {
    throw badRequest('Invalid team');
  }

  const { name, mascot, members = [] } = _input as {
    name?: unknown;
    mascot?: unknown;
    members?: unknown;
  };

  if (
    typeof name !== 'string' ||
    !name.trim() ||
    typeof mascot !== 'string' ||
    !mascot.trim() ||
    !Array.isArray(members)
  ) {
    throw badRequest('Invalid team');
  }

  const memberIds = members as unknown[];
  if (
    memberIds.some((memberId) => typeof memberId !== 'string' || !Types.ObjectId.isValid(memberId))
  ) {
    throw badRequest('Invalid team member');
  }

  const existingMembers = await User.find({
    _id: { $in: memberIds as string[] },
  }).lean();
  if (existingMembers.length !== memberIds.length) {
    throw badRequest('Team members must exist');
  }

  const team = await Team.create({
    name: name.trim(),
    mascot: mascot.trim(),
    members: memberIds,
  });

  if (memberIds.length > 0) {
    await User.updateMany(
      { _id: { $in: memberIds as string[] } },
      { $set: { team: team._id } },
    );
  }

  return team;
}

export async function getLeaderboard() {
  const totals = await Activity.aggregate<{ _id: Types.ObjectId; totalPoints: number }>([
    { $group: { _id: '$team', totalPoints: { $sum: '$points' } } },
    { $sort: { totalPoints: -1 } },
  ]);

  const teams = await Team.find({
    _id: { $in: totals.map((entry) => entry._id) },
  }).lean();
  const teamNames = new Map(
    teams.map((team) => [team._id.toString(), team.name]),
  );

  return totals
    .map((entry, index) => ({
      teamName: teamNames.get(entry._id.toString()),
      totalPoints: entry.totalPoints,
      rank: index + 1,
    }))
    .filter((entry) => entry.teamName);
}

export async function suggestWorkouts(userEmail: string) {
  const user = await User.findOne({ email: userEmail }).lean();
  if (!user) {
    throw Object.assign(new Error('User not found'), { status: 404 });
  }

  const activities = await Activity.find({ user: user._id }).lean();
  const activityTypes = activities.map((activity) => String(activity.type).toLowerCase());
  let focus = String(user.fitnessGoal).toLowerCase();

  if (activityTypes.includes('strength')) {
    focus = 'strength';
  } else if (activityTypes.some((type) => ['run', 'walk', 'cycle', 'cycling', 'cardio'].includes(type))) {
    focus = 'endurance';
  }

  const matching = await Workout.find({ focus }).lean();
  const workouts = matching.length > 0 ? matching : await Workout.find().lean();
  const activityText = activityTypes.length > 0
    ? `${activityTypes[0]} activity`
    : `${focus} fitness goal`;

  return workouts.map((workout) => ({
    ...workout,
    reason: `Matches your ${activityText} and ${focus} focus`,
  }));
}

export { User };
