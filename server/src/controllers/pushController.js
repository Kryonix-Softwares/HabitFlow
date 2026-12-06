
import * as webpush from 'web-push';
import PushSubscription from '../models/PushSubscription.js';

const publicKey = process.env.VAPID_PUBLIC_KEY;
const privateKey = process.env.VAPID_PRIVATE_KEY;
const subject = process.env.VAPID_SUBJECT;

if (publicKey && privateKey && subject) {
  webpush.setVapidDetails(subject, publicKey, privateKey);
}

// Save browser subscription
export const subscribePush = async (req, res) => {
  try {
    const { subscription, device } = req.body;

    if (
      !subscription?.endpoint ||
      !subscription?.keys?.p256dh ||
      !subscription?.keys?.auth
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid push subscription'
      });
    }

    const savedSubscription = await PushSubscription.findOneAndUpdate(
      { endpoint: subscription.endpoint },
      {
        $set: {
          userId: req.user._id,
          endpoint: subscription.endpoint,
          keys: subscription.keys,
          expirationTime: subscription.expirationTime || null,
          device: device || 'android',
          userAgent: req.headers['user-agent'] || ''
        }
      },
      {
        new: true,
        upsert: true,
        runValidators: true
      }
    );

    return res.status(200).json({
      success: true,
      message: 'Push notifications enabled',
      data: {
        id: savedSubscription._id
      }
    });
  } catch (error) {
    console.error('Push subscribe error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to save push subscription'
    });
  }
};

// Remove current browser subscription
export const unsubscribePush = async (req, res) => {
  try {
    const { endpoint } = req.body;

    if (!endpoint) {
      return res.status(400).json({
        success: false,
        message: 'Subscription endpoint is required'
      });
    }

    await PushSubscription.deleteOne({
      userId: req.user._id,
      endpoint
    });

    return res.json({
      success: true,
      message: 'Push notifications disabled'
    });
  } catch (error) {
    console.error('Push unsubscribe error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to remove push subscription'
    });
  }
};

// Send a test notification to the current user's devices
export const testPush = async (req, res) => {
  try {
    if (!publicKey || !privateKey || !subject) {
      return res.status(503).json({
        success: false,
        message: 'Push notification service is not configured'
      });
    }

    const subscriptions = await PushSubscription.find({
      userId: req.user._id
    });

    if (!subscriptions.length) {
      return res.status(404).json({
        success: false,
        message: 'No registered devices found'
      });
    }

    const payload = JSON.stringify({
      title: 'HabitFlow Test Notification',
      body: 'Great! Your HabitFlow push notifications are working.',
      url: '/dashboard',
      tag: 'habitflow-test'
    });

    const results = await Promise.allSettled(
      subscriptions.map(async (item) => {
        try {
          await webpush.sendNotification(
            {
              endpoint: item.endpoint,
              keys: item.keys
            },
            payload,
            {
              TTL: 60
            }
          );

          return { success: true };
        } catch (error) {
          if (error.statusCode === 404 || error.statusCode === 410) {
            await PushSubscription.deleteOne({ _id: item._id });
          }

          throw error;
        }
      })
    );

    const sent = results.filter(
      result => result.status === 'fulfilled'
    ).length;

    return res.json({
      success: sent > 0,
      message: `${sent} of ${subscriptions.length} test notifications sent`,
      sent,
      total: subscriptions.length
    });
  } catch (error) {
    console.error('Push test error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to send test notification'
    });
  }
};
