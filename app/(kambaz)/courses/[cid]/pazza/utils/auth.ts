const INSTRUCTOR_ROLES = ["FACULTY", "TA", "ADMIN"];

type WithRole = { role?: string } | null | undefined;

export const isInstructor = (user: WithRole) =>
  INSTRUCTOR_ROLES.includes(user?.role ?? "");

export const canModify = (
  authorId: string | undefined,
  user: { _id: string; role?: string } | null | undefined,
) => (!!user && authorId === user._id) || isInstructor(user);
