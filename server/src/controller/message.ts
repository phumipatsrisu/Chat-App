import Message from "../models/Message";
import { Request, Response } from "express";

export const getRoomMessage = async (req: Request, res: Response) => {
  try {
    const { roomId } = req.params;
    const messages = await Message.find({ room: roomId })
      .populate("sender", "name")
      .sort({ createdAt: 1 });
    res
      .status(200)
      .json({ message: "Get message success", messages: messages });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server Error" });
  }
};
