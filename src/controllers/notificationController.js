import { Notification } from "../models/Notification.js";

export const listNotifications = async (req, res) => {
  const notifications = await Notification.find({ recipient: req.user._id }).sort({ createdAt: -1 });
  return res.json(notifications);
};

export const markNotificationRead = async (req, res) => {
  const { id } = req.params;
  const notification = await Notification.findOneAndUpdate(
    { _id: id, recipient: req.user._id },
    { read: true },
    { new: true }
  );

  if (!notification) return res.status(404).json({ message: "Notificacion no encontrada." });
  return res.json(notification);
};
