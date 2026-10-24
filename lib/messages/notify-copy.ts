/**
 * Notes about notifications that show on the Settings screen and in the full-screen "turn on notifications" ask
 * (primer-copy.ts). One place, so the wording stays plain and kind and notify-copy.test.ts can check it. English for now;
 * the Pidgin version needs a native speaker's review.
 */
export const notifyCopy = {
  blocked: "This phone is set to block notifications from PennyPlan. Open your phone's settings for PennyPlan or this site to allow them.",
  couldNotTurnOn: "We couldn't turn them on just now. Check your connection and try again.",

  // Android: the person can ask for notifications to pop up at the top of the screen; a web page cannot do it for them
  androidTip: "Want them to pop up at the top of your screen? Open your phone's Settings, find PennyPlan, then Notifications, and choose “Pop on screen”.",

  // this copy of the app was built with no push key (a setup problem on our side, not something the person did)
  notConfigured: "Notifications are not switched on for this copy of PennyPlan yet.",
};
