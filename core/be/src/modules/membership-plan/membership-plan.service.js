export const ACCESS_INCLUDE = {
  frames: { include: { frame: true } },
  areas: { include: { roomType: true } },
};
/** Trả các khung giờ và khu tập đã gán cho kỳ gói. */
export const toPlanView = (plan) => ({
  ...plan,
  frames: plan.frames.map((row) => row.frame),
  areas: plan.areas.map((row) => row.roomType),
});
