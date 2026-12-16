const Notification = require('../models/Notification');

const createAndEmitNotification = async (io, { recipient, sender, type, title, message, link }) => {
  try {
    const notification = await Notification.create({
      recipient,
      sender,
      type,
      title,
      message,
      link,
    });

    if (io) {
      io.to(`user:${recipient.toString()}`).emit('new_notification', notification);
    }
    return notification;
  } catch (err) {
    console.error('Notification error:', err.message);
    return null;
  }
};

module.exports = { createAndEmitNotification };
