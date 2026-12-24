import * as Notifications from 'expo-notifications';

import { away, isAndroid } from './device';
import { planReminders, type Doc } from './logic';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false,
  }),
});

export async function askPermission(): Promise<boolean> {
  await ready;
  const { granted, canAskAgain } = await Notifications.getPermissionsAsync();
  if (granted || !canAskAgain) return granted;
  return (await away(() => Notifications.requestPermissionsAsync())).granted;
}

/** Android refuse toute notification sans canal, et ne demande l'autorisation qu'une fois le canal créé. */
const CHANNEL = 'rappels';
const ready = isAndroid
  ? Notifications.setNotificationChannelAsync(CHANNEL, { name: "Rappels d'expiration", importance: Notifications.AndroidImportance.DEFAULT }).catch(() => null)
  : null;

let queue: Promise<unknown> = Promise.resolve();

/** Reprogramme tous les rappels. Les appels se suivent, pour ne pas créer de doublons. */
export function syncReminders(docs: Doc[]) {
  queue = queue
    .then(async () => {
      await ready;
      if (!(await Notifications.getPermissionsAsync()).granted) return;
      await Notifications.cancelAllScheduledNotificationsAsync();
      for (const r of planReminders(docs, new Date())) {
        await Notifications.scheduleNotificationAsync({
          content: { title: r.title, body: r.body, data: { docId: r.docId } },
          trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: r.at, channelId: CHANNEL },
        });
      }
    })
    .catch((e) => console.warn('Rappels non programmés', e));
  return queue;
}
