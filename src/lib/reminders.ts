import * as Notifications from 'expo-notifications';

import { planReminders, type Doc } from './logic';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false,
  }),
});

export async function askPermission(): Promise<boolean> {
  const { granted, canAskAgain } = await Notifications.getPermissionsAsync();
  if (granted || !canAskAgain) return granted;
  return (await Notifications.requestPermissionsAsync()).granted;
}

let queue: Promise<unknown> = Promise.resolve();

/** Reprogramme tous les rappels. Les appels se suivent, pour ne pas créer de doublons. */
export function syncReminders(docs: Doc[]) {
  queue = queue
    .then(async () => {
      if (!(await Notifications.getPermissionsAsync()).granted) return;
      await Notifications.cancelAllScheduledNotificationsAsync();
      for (const r of planReminders(docs, new Date())) {
        await Notifications.scheduleNotificationAsync({
          content: { title: r.title, body: r.body, data: { docId: r.docId } },
          trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: r.at },
        });
      }
    })
    .catch((e) => console.warn('Rappels non programmés', e));
  return queue;
}
